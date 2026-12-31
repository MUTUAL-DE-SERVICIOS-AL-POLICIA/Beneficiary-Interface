"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Checkbox } from "@heroui/checkbox";
import { Divider } from "@heroui/divider";
import { Input } from "@heroui/input";
import { addToast } from "@heroui/toast";
import { useState } from "react";

import { DocumentsDataIcon } from "@/components";

export default function ReportsPage() {
  const dateNow = new Date().toISOString().split("T")[0];

  const [dateFrom, setDateFrom] = useState(dateNow);
  const [dateTo, setDateTo] = useState(dateNow);
  const [allRecords, setAllRecords] = useState(false);
  const [loading, setLoading] = useState(false);

  const downloadReport = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        report: "registerFingerprints",
        dateFrom,
        dateTo,
        allRecords: String(allRecords),
      });

      const response = await fetch(`/api/beneficiaries/report?${params.toString()}`, {
        cache: "no-store",
      });

      if (!response.ok) {
        addToast({
          title: "No se pudo generar el reporte",
          description: "Intenta nuevamente o verifica los parámetros.",
          color: "danger",
          timeout: 3500,
          shouldShowTimeoutProgress: true,
        });

        return;
      }

      const blob = await response.blob();
      const contentDisposition = response.headers.get("Content-Disposition");
      const filename =
        contentDisposition?.match(/filename="?([^"]+)"?/i)?.[1] ?? "reporte-huellas.csv";

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      addToast({
        title: "No se pudo generar el reporte",
        description: "Ocurrió un error al descargar el archivo.",
        color: "danger",
        timeout: 3500,
        shouldShowTimeoutProgress: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex justify-center md:flex-row flex-wrap gap-3 p-4 h-[calc(100vh-135px)]">
      <div className="flex-1 min-w-[260px] max-w-[340px] h-full">
        <Card className="flex flex-col border-2 h-full w-full">
          <CardHeader className="flex-col items-start gap-1">
            <h2 className="text-lg font-semibold">Reportes</h2>
            <p className="text-small text-default-600">Huellas dactilares registradas</p>
          </CardHeader>
          <Divider />
          <CardBody className="flex flex-col gap-4">
            <Input
              isDisabled={allRecords}
              label="Desde"
              type="date"
              value={dateFrom}
              variant="bordered"
              onValueChange={setDateFrom}
            />
            <Input
              isDisabled={allRecords}
              label="Hasta"
              type="date"
              value={dateTo}
              variant="bordered"
              onValueChange={setDateTo}
            />
            <Checkbox isSelected={allRecords} onValueChange={setAllRecords}>
              Generar todos los registros
            </Checkbox>
            <Button
              className="mt-auto"
              color="success"
              isLoading={loading}
              onPress={downloadReport}
            >
              GENERAR
            </Button>
          </CardBody>
        </Card>
      </div>

      <Card className="flex-1 border-2 min-w-[420px] h-full">
        <CardHeader>
          <h2 className="text-lg font-semibold">Reporte seleccionado</h2>
        </CardHeader>
        <Divider />
        <CardBody>
          <div className="flex items-center gap-3 rounded-medium border border-default-200 p-3">
            <DocumentsDataIcon className="h-6 w-6 shrink-0" />
            <span className="text-small font-medium">
              REPORTE DE BENEFICIARIOS CON HUELLAS DIGITALES REGISTRADAS
            </span>
          </div>
        </CardBody>
      </Card>
    </section>
  );
}
