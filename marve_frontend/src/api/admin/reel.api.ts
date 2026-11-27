
import axiosInstance from "@/src/lib/axios";

import type {
  Reel,
  ReelFilters,
  ReelListResult,
  ReelApiResponse,
  ReelStatus,
} from "@/src/types/admin/reel.types";

/* =========================================================
   API ENDPOINTS
========================================================= */

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  REEL: {
    CREATE: "/admin/reels/create",
    LIST: "/admin/reels/list",
    DETAILS: (uuid: string) => `/admin/reels/list/${uuid}`,
    UPDATE: (uuid: string) => `/admin/reels/update/${uuid}`,
    STATUS: (uuid: string) => `/admin/reels/status/${uuid}`,
    DELETE: (uuid: string) => `/admin/reels/${uuid}`,
  },
};

/* =========================================================
   REQUEST TYPES
========================================================= */

export interface CreateReelRequest {
  title: string;
  subtitle?: string | null;
  instagram_url: string;
  product_id: number;
  status?: ReelStatus;
  sort_order?: number;

  video: File;
  thumbnail?: File | null;
}

export type UpdateReelRequest = Partial<
  Omit<CreateReelRequest, "video" | "thumbnail">
> & {
  video?: File | null;
  thumbnail?: File | null;
};

export interface UpdateReelStatusRequest {
  status: ReelStatus;
}

/* =========================================================
   API RESPONSE TYPES
========================================================= */

export type CreateReelApiResponse = ReelApiResponse<Reel>;

export type GetReelApiResponse = ReelApiResponse<Reel>;

export type UpdateReelApiResponse = ReelApiResponse<Reel>;

export type UpdateReelStatusApiResponse = ReelApiResponse<Reel>;

export type DeleteReelApiResponse = ReelApiResponse<null>;

export type GetReelsApiResponse = ReelApiResponse<
  ReelListResult | Reel[]
>;

/* =========================================================
   COMMON HELPERS
========================================================= */

const appendIfDefined = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined
) => {
  if (value !== undefined && value !== null) {
    formData.append(key, String(value));
  }
};

/* =========================================================
   APPEND REEL FIELDS
========================================================= */

type ReelFieldsPayload = Partial<
  Pick<
    CreateReelRequest,
    | "title"
    | "subtitle"
    | "instagram_url"
    | "product_id"
    | "status"
    | "sort_order"
  >
>;

const appendReelFields = (
  formData: FormData,
  payload: ReelFieldsPayload
) => {
  appendIfDefined(formData, "title", payload.title);
  appendIfDefined(formData, "subtitle", payload.subtitle);
  appendIfDefined(formData, "instagram_url", payload.instagram_url);
  appendIfDefined(formData, "product_id", payload.product_id);
  appendIfDefined(formData, "status", payload.status);
  appendIfDefined(formData, "sort_order", payload.sort_order);
};

/* =========================================================
   APPEND REEL MEDIA
========================================================= */

const appendReelMedia = (
  formData: FormData,
  payload: {
    video?: File | null;
    thumbnail?: File | null;
  }
) => {
  if (payload.video) {
    formData.append("video", payload.video);
  }

  if (payload.thumbnail) {
    formData.append("thumbnail", payload.thumbnail);
  }
};

/* =========================================================
   CREATE REEL API
========================================================= */

export const createReelApi = async (
  payload: CreateReelRequest
): Promise<CreateReelApiResponse> => {
  const formData = new FormData();

  appendReelFields(formData, payload);
  appendReelMedia(formData, payload);

  const response = await axiosInstance.post<CreateReelApiResponse>(
    API.REEL.CREATE,
    formData
  );

  return response.data;
};

/* =========================================================
   GET REELS API
========================================================= */

export const getReelsApi = async (
  params: ReelFilters = {}
): Promise<GetReelsApiResponse> => {
  const queryParams: Record<string, string | number | boolean> = {};

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      queryParams[key] = value as string | number | boolean;
    }
  });

  const response = await axiosInstance.get<GetReelsApiResponse>(
    API.REEL.LIST,
    {
      params: queryParams,
    }
  );

  return response.data;
};

/* =========================================================
   GET REEL DETAILS API
========================================================= */

export const getReelApi = async (
  uuid: string
): Promise<GetReelApiResponse> => {
  const response = await axiosInstance.get<GetReelApiResponse>(
    API.REEL.DETAILS(uuid)
  );

  return response.data;
};

/* =========================================================
   UPDATE REEL API
========================================================= */

export const updateReelApi = async (
  uuid: string,
  payload: UpdateReelRequest
): Promise<UpdateReelApiResponse> => {
  const formData = new FormData();

  appendReelFields(formData, payload);
  appendReelMedia(formData, payload);

  const response = await axiosInstance.patch<UpdateReelApiResponse>(
    API.REEL.UPDATE(uuid),
    formData
  );

  return response.data;
};

/* =========================================================
   UPDATE REEL STATUS API
========================================================= */

export const updateReelStatusApi = async (
  uuid: string,
  payload: UpdateReelStatusRequest
): Promise<UpdateReelStatusApiResponse> => {
  const response =
    await axiosInstance.patch<UpdateReelStatusApiResponse>(
      API.REEL.STATUS(uuid),
      payload
    );

  return response.data;
};

/* =========================================================
   DELETE REEL API
========================================================= */

export const deleteReelApi = async (
  uuid: string
): Promise<DeleteReelApiResponse> => {
  const response = await axiosInstance.delete<DeleteReelApiResponse>(
    API.REEL.DELETE(uuid)
  );

  return response.data;
};
