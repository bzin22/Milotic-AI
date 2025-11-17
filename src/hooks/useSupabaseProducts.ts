import { useEffect } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { productsAtom, productAssetsAtom, selectedProductAtom, currentStoreBrandAtom } from '../store/atoms';
import type { Product } from '../types/dashboard';
import {
  fetchProductsByStoreBrand,
  createProduct as createProductService,
  updateProduct as updateProductService,
  deleteProduct as deleteProductService,
} from '../services/supabase/productService';
import {
  uploadAssetToStorage,
  createProductAsset,
  updateProductAsset as updateProductAssetService,
  deleteProductAsset as deleteProductAssetService,
} from '../services/supabase/productAssetService';

const productQueryKeys = {
  all: (storeBrandId: string | null) => ['products', storeBrandId] as const,
};

export function useSupabaseProducts() {
  const [products, setProducts] = useAtom(productsAtom);
  const setProductAssets = useSetAtom(productAssetsAtom);
  const setSelectedProduct = useSetAtom(selectedProductAtom);
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom);
  const storeBrandId = currentStoreBrand?.id ?? null;
  const queryClient = useQueryClient();

  const productsQuery = useQuery({
    queryKey: productQueryKeys.all(storeBrandId),
    queryFn: () => fetchProductsByStoreBrand(storeBrandId!),
    enabled: Boolean(storeBrandId),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (productsQuery.data) {
      setProducts(productsQuery.data);
      setProductAssets(productsQuery.data.flatMap((product) => product.assets));
    } else if (!storeBrandId && !productsQuery.isLoading) {
      setProducts([]);
      setProductAssets([]);
    }
  }, [productsQuery.data, productsQuery.isLoading, setProducts, setProductAssets, storeBrandId]);

  const invalidateProducts = () => {
    if (storeBrandId) {
      queryClient.invalidateQueries({ queryKey: productQueryKeys.all(storeBrandId) });
    }
  };

  const createProductMutation = useMutation({
    mutationFn: (product: Omit<Product, 'id' | 'createdAt' | 'assets'>) => createProductService(product),
    onSuccess: (newProduct, variables) => {
      queryClient.setQueryData<Product[]>(productQueryKeys.all(storeBrandId), (old = []) => [newProduct, ...old]);
      toast.success(`${variables.name} added`);
      invalidateProducts();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to add product';
      toast.error(message);
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Product> }) =>
      updateProductService(id, updates),
    onSuccess: (updated) => {
      queryClient.setQueryData<Product[]>(productQueryKeys.all(storeBrandId), (old = []) =>
        old.map((product) => (product.id === updated.id ? updated : product)),
      );
      toast.success('Product updated');
      invalidateProducts();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to update product';
      toast.error(message);
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (productId: string) => deleteProductService(productId),
    onSuccess: (_data, productId) => {
      const deletedProduct = products.find((product) => product.id === productId);
      queryClient.setQueryData<Product[]>(productQueryKeys.all(storeBrandId), (old = []) =>
        old.filter((product) => product.id !== productId),
      );
      toast.success(`${deletedProduct?.name || 'Product'} deleted`);
      invalidateProducts();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to delete product';
      toast.error(message);
    },
  });

  const addProduct = (product: Omit<Product, 'id' | 'createdAt' | 'assets'>) =>
    createProductMutation.mutateAsync(product);
  const updateProduct = (id: string, updates: Partial<Product>) =>
    updateProductMutation.mutateAsync({ id, updates });
  const deleteProduct = (id: string) => deleteProductMutation.mutateAsync(id);

  const toggleStock = async (id: string): Promise<void> => {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    const newStatus = !product.inStock;
    try {
      await updateProduct(id, { inStock: newStatus });
      const statusText = newStatus ? 'in stock' : 'out of stock';
      toast.success(`${product.name} marked ${statusText}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update stock status';
      toast.error(message);
      throw error;
    }
  };

  const getProductById = (id: string): Product | undefined => {
    return products.find((p) => p.id === id);
  };

  const getInStockProducts = (): Product[] => {
    return products.filter((p) => p.inStock);
  };

  const getOutOfStockProducts = (): Product[] => {
    return products.filter((p) => !p.inStock);
  };

  const selectProduct = (product: Product | null): void => {
    setSelectedProduct(product);
  };

  const uploadProductImage = async (productId: string, file: File): Promise<string> => {
    if (!currentStoreBrand) {
      throw new Error('No storeBrand selected');
    }

    try {
      const storeBrandSlug = currentStoreBrand.brandName.toLowerCase().replace(/\s+/g, '');
      const publicUrl = await uploadAssetToStorage(file, storeBrandSlug);

      const asset = await createProductAsset({
        productId,
        kind: 'hero',
        url: publicUrl,
        thumbnailUrl: publicUrl,
        aspectRatio: '4:5',
        focalPoint: { x: 0.5, y: 0.5 },
        isPrimary: false,
      });

      queryClient.setQueryData<Product[]>(productQueryKeys.all(storeBrandId), (old = []) =>
        old.map((product) =>
          product.id === productId ? { ...product, assets: [...product.assets, asset] } : product,
        ),
      );

      toast.success('Image uploaded');
      invalidateProducts();
      return publicUrl;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to upload image';
      toast.error(message);
      throw error;
    }
  };

  const updateAsset = async (
    assetId: string,
    productId: string,
    updates: Partial<{ isPrimary: boolean }>,
  ): Promise<void> => {
    try {
      const updatedAsset = await updateProductAssetService(assetId, updates);

      queryClient.setQueryData<Product[]>(productQueryKeys.all(storeBrandId), (old = []) =>
        old.map((product) =>
          product.id === productId
            ? {
                ...product,
                assets: product.assets.map((asset) => (asset.id === assetId ? updatedAsset : asset)),
              }
            : product,
        ),
      );

      toast.success('Asset updated');
      invalidateProducts();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update asset';
      toast.error(message);
      throw error;
    }
  };

  const deleteAsset = async (assetId: string, productId: string): Promise<void> => {
    try {
      await deleteProductAssetService(assetId);

      queryClient.setQueryData<Product[]>(productQueryKeys.all(storeBrandId), (old = []) =>
        old.map((product) =>
          product.id === productId
            ? { ...product, assets: product.assets.filter((asset) => asset.id !== assetId) }
            : product,
        ),
      );

      toast.success('Asset deleted');
      invalidateProducts();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete asset';
      toast.error(message);
      throw error;
    }
  };

  return {
    products,
    productsQuery,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleStock,
    getProductById,
    getInStockProducts,
    getOutOfStockProducts,
    selectProduct,
    uploadProductImage,
    updateAsset,
    deleteAsset,
  };
}
