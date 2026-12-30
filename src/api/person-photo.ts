"use server";

import { apiClient } from "@/utils/services";
import { ResponseData } from "@/utils/interfaces";

export const createPersonPhoto = async (
  personId: string,
  identityCard: string,
  body: any,
): Promise<ResponseData> => {
  try {
    const response = await apiClient.POST(
      `beneficiaries/persons/${personId}/createPhoto/${identityCard}`,
      body,
      true,
    );
    const data = await response.json();

    if (!response.ok) {
      return {
        error: true,
        message: "Error al registrar la foto",
      };
    }

    return {
      error: data.error,
      message: data.message,
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Error al registrar la foto",
    };
  }
};

export const updatePersonPhoto = async (
  personId: string,
  identityCard: string,
  body: any,
): Promise<ResponseData> => {
  try {
    const response = await apiClient.PATCH(
      `beneficiaries/persons/${personId}/updatePhoto/${identityCard}`,
      body,
      true,
    );
    const data = await response.json();

    if (!response.ok) {
      return {
        error: true,
        message: "Error al actualizar la foto",
      };
    }

    return {
      error: data.error,
      message: data.message,
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Error al actualizar la foto",
    };
  }
};

export const deletePersonPhoto = async (personId: string): Promise<ResponseData> => {
  try {
    const response = await apiClient.DELETE(`beneficiaries/persons/${personId}/deletePhoto`);
    const data = await response.json();

    if (!response.ok) {
      return {
        error: true,
        message: "Error al eliminar la foto",
      };
    }

    return {
      error: data.error,
      message: data.message,
    };
  } catch (error) {
    return {
      error: true,
      message: error instanceof Error ? error.message : "Error al eliminar la foto",
    };
  }
};
