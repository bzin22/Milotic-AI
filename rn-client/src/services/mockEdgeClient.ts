export type DisplayImagePayload = {
  imageUrl: string;
  title: string;
  attribution: string;
};

const EDGE_FUNCTION_URL = "https://jsonplaceholder.typicode.com/photos";
const MAX_PHOTO_ID = 5000;

const normalizeIdentifier = (value: string) => value.trim().toLowerCase();

const hashIdentifier = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

export const fetchDisplayImage = async (
  displayId: string
): Promise<DisplayImagePayload> => {
  const normalized = normalizeIdentifier(displayId);

  if (!normalized) {
    throw new Error("Display identifier is required.");
  }

  const photoId = (hashIdentifier(normalized) % MAX_PHOTO_ID) + 1;
  const response = await fetch(`${EDGE_FUNCTION_URL}/${photoId}`);

  if (!response.ok) {
    throw new Error("Edge function request failed.");
  }

  const payload = await response.json();

  return {
    imageUrl: payload.url,
    title: payload.title,
    attribution: "Mock data via JSONPlaceholder",
  };
};

