import { Modal } from "../../../../components/common";
import CvDocumentPreview from "./CvDocumentPreview";
import styles from "./UploadedCvPreview.module.css";

interface UploadedCvPreviewProps {
    file: File;
    onClose: () => void;
}

export default function UploadedCvPreview({ file, onClose }: UploadedCvPreviewProps) {
    return (
        <Modal isOpen onClose={onClose} title="CV vừa tải lên" className={styles.dialog}>
            <CvDocumentPreview file={file} />
        </Modal>
    );
}
