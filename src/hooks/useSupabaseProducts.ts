import { useAtom, useSetAtom, useAtomValue } from 'jotai';
import { productsAtom, productAssetsAtom, selectedProductAtom, currentRestaurantAtom } from '../store/atoms';
import type { Product } from '../types/dashboard';
import { toast } from 'sonner';
import {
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

export function useSupabaseProducts() {
  const [products, setProducts] = useAtom(productsAtom);
  const setProductAssets = useSetAtom(productAssetsAtom);
  const setSelectedProduct = useSetAtom(selectedProductAtom);
  const currentRestaurant = useAtomValue(currentRestaurantAtom);

  const addProduct = async (product: Omit<Product, 'id' | 'createdAt' | 'assets'>): Promise<Product> => {
    try {
      const newProduct = await createProductService(product);
      setProducts((prev) => [newProduct, ...prev]);
      toast.success(`${product.name} added`);
      return newProduct;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add product';
      toast.error(message);
      throw error;
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>): Promise<void> => {
    try {
      const updated = await updateProductService(id, updates);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setProductAssets((prev) => [
        ...prev.filter((a) => a.productId !== id),
        ...updated.assets,
      ]);
      toast.success('Product updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update product';
      toast.error(message);
      throw error;
    }
  };

  const deleteProduct = async (id: string): Promise<void> => {
    const product = products.find((p) => p.id === id);
    try {
      await deleteProductService(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setProductAssets((prev) => prev.filter((a) => a.productId !== id));
      toast.success(`${product?.name || 'Product'} deleted`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete product';
      toast.error(message);
      throw error;
    }
  };

  const toggleStock = async (id: string): Promise<void> => {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    const newStatus = !product.inStock;
    try {
      await updateProduct(id, { inStock: newStatus });
      const statusText = newStatus ? 'in stock' : 'out of stock';
      toast.success(`${product.name} marked ${statusText}`);
    } catch (error) {
      toast.error('Failed to update stock status');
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
    if (!currentRestaurant) {
      throw new Error('No restaurant selected');
    }

    try {
      const restaurantSlug = currentRestaurant.brandName.toLowerCase().replace(/\s+/g, '');
      const publicUrl = await uploadAssetToStorage(file, restaurantSlug);

      const asset = await createProductAsset({
        productId,
        kind: 'hero',
        url: publicUrl,
        thumbnailUrl: publicUrl,
        aspectRatio: '4:5',
        focalPoint: { x: 0.5, y: 0.5 },
        isPrimary: false,
      });

      setProductAssets((prev) => [...prev, asset]);
      
      const product = await getProductById(productId);
      if (product) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId ? { ...p, assets: [...p.assets, asset] } : p
          )
        );
      }

      return publicUrl;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to upload image';
      toast.error(message);
      throw error;
    }
  };

  const updateAsset = async (assetId: string, productId: string, updates: Partial<{ isPrimary: boolean }>): Promise<void> => {
    try {
      const updatedAsset = await updateProductAssetService(assetId, updates);
      
      setProductAssets((prev) =>
        prev.map((a) => (a.id === assetId ? updatedAsset : a))
      );
      
      const product = getProductById(productId);
      if (product) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? { ...p, assets: p.assets.map((a) => (a.id === assetId ? updatedAsset : a)) }
              : p
          )
        );
      }
      
      toast.success('Asset updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update asset';
      toast.error(message);
      throw error;
    }
  };

  const deleteAsset = async (assetId: string, productId: string): Promise<void> => {
    try {
      await deleteProductAssetService(assetId);
      
      setProductAssets((prev) => prev.filter((a) => a.id !== assetId));
      
      const product = getProductById(productId);
      if (product) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId
              ? { ...p, assets: p.assets.filter((a) => a.id !== assetId) }
              : p
          )
        );
      }
      
      toast.success('Asset deleted');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete asset';
      toast.error(message);
      throw error;
    }
  };

  return {
    products,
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

