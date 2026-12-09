import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import { Modal } from "../../../../components/common";
import styles from "./UploadedCvPreview.module.css";

interface UploadedCvPreviewProps {
    file: File;
    onClose: () => void;
}

export default function UploadedCvPreview({ file, onClose }: UploadedCvPreviewProps) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const original = useRef<HTMLAnchorElement>(null);
    const scrollArea = useRef<HTMLDivElement>(null);
    const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [renderedPage, setRenderedPage] = useState(0);
    const [error, setError] = useState("");

    useEffect(() => {
        const url = URL.createObjectURL(file.slice(0, file.size, "application/pdf"));
        if (original.current) original.current.href = url;
        let active = true;
        let task: PDFDocumentLoadingTask | undefined;

        async function load() {
            const [reader, data] = await Promise.all([import("pdfjs-dist"), file.arrayBuffer()]);
            if (!active) return;
            reader.GlobalWorkerOptions.workerSrc = workerUrl;
            const base = import.meta.env.BASE_URL + "pdf-assets/";
            task = reader.getDocument({
                data,
                cMapUrl: base + "cmaps/",
                cMapPacked: true,
                standardFontDataUrl: base + "standard_fonts/",
                wasmUrl: base + "wasm/",
                iccUrl: base + "iccs/",
                isEvalSupported: false,
            });
            const document = await task.promise;
            if (active) setPdf(document);
        }

        void load().catch(() => {
            if (active) setError("Không thể hiển thị bản xem trước. Bạn có thể mở tệp PDF gốc.");
        });
        return () => {
            active = false;
            if (task) void task.destroy();
            URL.revokeObjectURL(url);
        };
    }, [file]);

    useEffect(() => {
        const target = canvas.current;
        if (!pdf || !target) return;
        let active = true;
        let render: RenderTask | undefined;
        async function draw(document: PDFDocumentProxy, element: HTMLCanvasElement) {
            const page = await document.getPage(pageNumber);
            if (!active) return;
            const size = page.getViewport({ scale: 1 });
            const scale = Math.min(1400 / size.width, 4096 / size.height);
            const viewport = page.getViewport({ scale });
            element.width = Math.ceil(viewport.width);
            element.height = Math.ceil(viewport.height);
            render = page.render({ canvas: element, viewport });
            await render.promise;
            if (active) {
                setRenderedPage(pageNumber);
                scrollArea.current?.scrollTo(0, 0);
            }
        }
        void draw(pdf, target).catch(() => {
            if (active) setError("Không thể hiển thị trang này. Bạn có thể mở tệp PDF gốc.");
        });
        return () => {
            active = false;
            render?.cancel();
        };
    }, [pdf, pageNumber]);

    return (
        <Modal isOpen onClose={onClose} title="CV vừa tải lên" className={styles.dialog}>
            <div className={styles.toolbar}>
                <strong className={styles.filename}>{file.name}</strong>
                <a ref={original} target="_blank" rel="noopener noreferrer">Mở PDF gốc <ExternalLink size={15} /></a>
            </div>
            <div ref={scrollArea} className={styles.pages} aria-busy={!error && renderedPage !== pageNumber}>
                {error ? <p role="alert">{error}</p> : (
                    <>
                        {renderedPage !== pageNumber && <p role="status">Đang hiển thị CV…</p>}
                        <canvas ref={canvas} hidden={renderedPage !== pageNumber} role="img"
                            aria-label={`Trang ${pageNumber} của ${file.name}`} />
                    </>
                )}
            </div>
            {pdf && pdf.numPages > 1 && !error && (
                <nav className={styles.navigation} aria-label="Điều hướng trang CV">
                    <button type="button" disabled={pageNumber === 1} aria-label="Trang trước"
                        onClick={() => setPageNumber(pageNumber - 1)}><ChevronLeft size={18} /></button>
                    <span aria-live="polite">Trang {pageNumber} / {pdf.numPages}</span>
                    <button type="button" disabled={pageNumber === pdf.numPages} aria-label="Trang sau"
                        onClick={() => setPageNumber(pageNumber + 1)}><ChevronRight size={18} /></button>
                </nav>
            )}
        </Modal>
    );
}
