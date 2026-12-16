import { useMutation } from "@tanstack/react-query";
import { scanBarcodeApi } from "@/services/scanService";

export const useScanBarcode = () =>
  useMutation({
    mutationFn: (barcode) => scanBarcodeApi(barcode),
  });
