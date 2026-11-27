
import {
  createReelApi,
  getReelsApi,
  getReelApi,
  updateReelApi,
  updateReelStatusApi,
  deleteReelApi,
} from "@/src/api/admin/reel.api";

import type {
  CreateReelRequest,
  UpdateReelRequest,
  UpdateReelStatusRequest,
  GetReelsApiResponse,
  GetReelApiResponse,
  CreateReelApiResponse,
  UpdateReelApiResponse,
  UpdateReelStatusApiResponse,
  DeleteReelApiResponse,
} from "@/src/api/admin/reel.api";

import type { ReelFilters } from "@/src/types/admin/reel.types";

import {
  createReelSchema,
  updateReelSchema,
  updateReelStatusSchema,
} from "@/src/validations/admin/reel.validation";

import type {
  CreateReelFormValues,
  UpdateReelFormValues,
  UpdateReelStatusFormValues,
} from "@/src/validations/admin/reel.validation";

/* =========================================================
   CREATE REEL SERVICE
========================================================= */

export const createReelService = async (
  values: CreateReelFormValues
): Promise<CreateReelApiResponse> => {
  const payload = createReelSchema.parse(values);

  return await createReelApi(payload as CreateReelRequest);
};

/* =========================================================
   GET REELS SERVICE
========================================================= */

export const getReelsService = async (
  params: ReelFilters = {}
): Promise<GetReelsApiResponse> => {
  return await getReelsApi(params);
};

/* =========================================================
   GET REEL DETAILS SERVICE
========================================================= */

export const getReelDetailsService = async (
  uuid: string
): Promise<GetReelApiResponse> => {
  return await getReelApi(uuid);
};

/* =========================================================
   UPDATE REEL SERVICE
========================================================= */

export const updateReelService = async (
  uuid: string,
  values: UpdateReelFormValues
): Promise<UpdateReelApiResponse> => {
  const payload = updateReelSchema.parse(values);

  return await updateReelApi(uuid, payload as UpdateReelRequest);
};

/* =========================================================
   UPDATE REEL STATUS SERVICE
========================================================= */

export const updateReelStatusService = async (
  uuid: string,
  values: UpdateReelStatusFormValues
): Promise<UpdateReelStatusApiResponse> => {
  const payload = updateReelStatusSchema.parse(values);

  return await updateReelStatusApi(
    uuid,
    payload as UpdateReelStatusRequest
  );
};

/* =========================================================
   DELETE REEL SERVICE
========================================================= */

export const deleteReelService = async (
  uuid: string
): Promise<DeleteReelApiResponse> => {
  return await deleteReelApi(uuid);
};
