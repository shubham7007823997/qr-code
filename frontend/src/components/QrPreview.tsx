import { Download, FileDown, Printer } from "lucide-react";
import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Button } from "./Button";
import { api } from "../lib/api";
import type { Vehicle } from "../types/vehicle";

export const QrPreview = ({ vehicle }: { vehicle: Vehicle }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, vehicle.qrUrl, { width: 220, margin: 2 });
    }
  }, [vehicle.qrUrl]);

  const print = () => {
    const win = window.open("", "_blank", "width=420,height=580");
    const png = canvasRef.current?.toDataURL("image/png") ?? "";
    win?.document.write(`
      <html><body style="font-family: Arial; text-align:center; padding:24px">
        <h2>${vehicle.vehicleNumber}</h2>
        <img src="${png}" width="280" height="280" />
        <p>${vehicle.id}</p><p>Scan for current vehicle details</p>
      </body></html>
    `);
    win?.document.close();
    win?.print();
  };

  return (
    <div className="border-t border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink">QR Sticker</h3>
          <p className="max-w-xl break-all text-sm text-slate-600">{vehicle.qrUrl}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={api.assetUrl(`/vehicles/${vehicle.id}/qrcode`)} download>
            <Button type="button" variant="secondary" icon={<Download size={17} />}>PNG</Button>
          </a>
          <a href={api.assetUrl(`/vehicles/${vehicle.id}/qrcode.pdf`)} download>
            <Button type="button" variant="secondary" icon={<FileDown size={17} />}>PDF</Button>
          </a>
          <Button type="button" variant="secondary" onClick={print} icon={<Printer size={17} />}>Print</Button>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <canvas ref={canvasRef} className="h-[220px] w-[220px] rounded-md border border-line bg-white" />
        <div className="text-sm text-slate-600">
          <div className="font-semibold text-ink">{vehicle.id}</div>
          <div>{vehicle.vehicleNumber}</div>
          <div>Only this URL is encoded in the QR code.</div>
        </div>
      </div>
    </div>
  );
};
