"use client";

import { Avatar } from "@heroui/avatar";
import { Button } from "@heroui/button";
import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";
import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";

import { createPersonPhoto, deletePersonPhoto, updatePersonPhoto } from "@/api/person-photo";
import { CopyButton } from "@/components/common";
import { usePerson } from "@/utils/context/PersonContext";
import { basicPersonInfo } from "@/utils/types";

interface Props {
  user: basicPersonInfo;
  isPolice: boolean;
  isCopy?: boolean;
}

export const PhotoProfile = ({ user, isPolice, isCopy = false }: Props) => {
  const { person } = usePerson();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialPersonPhoto = (person as { personPhoto?: unknown }).personPhoto;
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [hasPhoto, setHasPhoto] = useState(
    Array.isArray(initialPersonPhoto) ? initialPersonPhoto.length > 0 : Boolean(initialPersonPhoto),
  );
  const [isLoadingPhoto, setIsLoadingPhoto] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const showError = (description: string) => {
    addToast({
      title: "No se pudo guardar la foto",
      description,
      color: "danger",
      timeout: 3500,
      shouldShowTimeoutProgress: true,
    });
  };

  const loadPhoto = useCallback(async () => {
    setIsLoadingPhoto(true);

    try {
      const response = await fetch(`/api/beneficiaries/persons/${person.id}/photo`, {
        cache: "no-store",
      });

      if (!response.ok) {
        setPhotoUrl(null);

        return;
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      setPhotoUrl(objectUrl);
    } catch {
      setPhotoUrl(null);
    } finally {
      setIsLoadingPhoto(false);
    }
  }, [person.id]);

  useEffect(() => {
    void loadPhoto();
  }, [loadPhoto]);

  useEffect(() => {
    const personPhoto = (person as { personPhoto?: unknown }).personPhoto;

    setHasPhoto(Array.isArray(personPhoto) ? personPhoto.length > 0 : Boolean(personPhoto));
  }, [person]);

  useEffect(() => {
    return () => {
      if (photoUrl) {
        URL.revokeObjectURL(photoUrl);
      }
    };
  }, [photoUrl]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const isJpeg = file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name);

    if (!isJpeg) {
      showError("La foto debe ser un archivo JPG.");

      return;
    }

    const formData = new FormData();

    formData.append(`file[${person.identityCard}]`, file);

    setIsUploading(true);

    try {
      const response = hasPhoto
        ? await updatePersonPhoto(String(person.id), person.identityCard, formData)
        : await createPersonPhoto(String(person.id), person.identityCard, formData);

      if (response.error) {
        showError(response.message);

        return;
      }

      addToast({
        title: "Foto guardada correctamente",
        description: response.message,
        color: "success",
        timeout: 3500,
        shouldShowTimeoutProgress: true,
      });

      setHasPhoto(true);
      await loadPhoto();
      router.refresh();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Ocurrió un error al subir la foto.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("¿Deseas eliminar la foto de esta persona?")) return;

    setIsUploading(true);

    try {
      const response = await deletePersonPhoto(String(person.id));

      if (response.error) {
        showError(response.message);

        return;
      }

      addToast({
        title: "Foto eliminada correctamente",
        description: response.message,
        color: "success",
        timeout: 3500,
        shouldShowTimeoutProgress: true,
      });

      setHasPhoto(false);
      await loadPhoto();
      router.refresh();
    } catch (error) {
      showError(error instanceof Error ? error.message : "Ocurrió un error al eliminar la foto.");
    } finally {
      setIsUploading(false);
    }
  };

  const actionsDisabled = isUploading || isLoadingPhoto;

  return (
    <div className="flex my-4">
      <div className="flex flex-col gap-1 items-center">
        <Avatar
          isBordered
          showFallback
          className={photoUrl ? "my-2 h-60 w-48 rounded-sm" : "my-2 h-16 w-16 rounded-sm"}
          src={photoUrl ?? (isPolice ? "/svg/police.svg" : undefined)}
        />
        <input
          ref={fileInputRef}
          accept="image/jpeg,image/jpg"
          className="hidden"
          type="file"
          onChange={handleFileChange}
        />
        <div className="flex flex-wrap justify-center gap-1">
          <Button
            color="primary"
            isLoading={isUploading}
            isDisabled={actionsDisabled}
            size="sm"
            variant="flat"
            onPress={() => fileInputRef.current?.click()}
          >
            {hasPhoto ? "Cambiar foto" : "Subir foto"}
          </Button>
          {hasPhoto && (
            <Button
              color="danger"
              isDisabled={actionsDisabled}
              size="sm"
              variant="flat"
              onPress={handleDelete}
            >
              Eliminar
            </Button>
          )}
        </div>
        <h4 className="text-medium font-semibold leading-none text-default-800 text-pretty text-center">
          {user?.fullName}
        </h4>
        <div className="flex items-center gap-1">
          <p className="font-semibold text-default-800 text-small">C.I.</p>
          <p className="text-default-600 text-small">{user?.identityCard}</p>
          {isCopy && <CopyButton placement="right" text={user?.identityCard} />}
        </div>
        {isPolice && (
          <div className="flex gap-1">
            <p className="text-small font-semibold text-default-800">NUP.</p>
            <p className="text-small text-default-600">{user?.nup}</p>
          </div>
        )}
        {user.kinship && (
          <div className="flex gap-1">
            <p className="text-small font-semibold text-default-800">{user?.kinship}</p>
          </div>
        )}
        {!user?.state && <p className="text-small text-yellow-600 text-center">- No vigente -</p>}
      </div>
    </div>
  );
};
