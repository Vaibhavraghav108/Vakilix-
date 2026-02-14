"""
Vakilix++ — Document Processor
Handles PDF and image extraction using Gemini Vision and PyPDF2.
"""

import io
import logging
from pathlib import Path
from PyPDF2 import PdfReader
from PIL import Image

from app.services.gemini_service import gemini_service
from app.prompts.analysis import EXTRACT_TEXT_PROMPT

logger = logging.getLogger(__name__)


async def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF file using PyPDF2."""
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        text_parts = []
        for i, page in enumerate(reader.pages):
            page_text = page.extract_text()
            if page_text and page_text.strip():
                text_parts.append(f"--- Page {i + 1} ---\n{page_text.strip()}")

        full_text = "\n\n".join(text_parts)

        # If PDF has very little text, it might be scanned — use Vision
        if len(full_text.strip()) < 100:
            logger.info("PDF has little extractable text, attempting Gemini Vision")
            return await extract_text_from_pdf_as_image(file_bytes)

        return full_text

    except Exception as e:
        logger.warning("PyPDF2 extraction failed: %s, trying Vision", e)
        return await extract_text_from_pdf_as_image(file_bytes)


async def extract_text_from_pdf_as_image(file_bytes: bytes) -> str:
    """Convert PDF to image and extract text via Gemini Vision."""
    try:
        # Try using pdf2image if available
        try:
            from pdf2image import convert_from_bytes
            images = convert_from_bytes(file_bytes, first_page=1, last_page=5)
            all_text = []
            for i, img in enumerate(images):
                img_bytes = io.BytesIO()
                img.save(img_bytes, format="PNG")
                text = await gemini_service.analyze_image(
                    img_bytes.getvalue(), EXTRACT_TEXT_PROMPT, mime_type="image/png"
                )
                all_text.append(f"--- Page {i + 1} ---\n{text}")
            return "\n\n".join(all_text)
        except ImportError:
            # pdf2image not installed — send raw bytes as image
            logger.info("pdf2image not available, sending PDF bytes directly to Gemini")
            text = await gemini_service.analyze_image(
                file_bytes, EXTRACT_TEXT_PROMPT, mime_type="application/pdf"
            )
            return text

    except Exception as e:
        logger.error("Vision extraction failed: %s", e)
        return ""


async def extract_text_from_image(file_bytes: bytes, mime_type: str = "image/png") -> str:
    """Extract text from an image file using Gemini Vision."""
    try:
        text = await gemini_service.analyze_image(
            file_bytes, EXTRACT_TEXT_PROMPT, mime_type=mime_type
        )
        return text
    except Exception as e:
        logger.error("Image text extraction failed: %s", e)
        return ""


async def process_document(file_bytes: bytes, filename: str) -> str:
    """
    Process an uploaded document and return extracted text.
    Supports PDF, PNG, JPG, JPEG.
    """
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        text = await extract_text_from_pdf(file_bytes)
    elif ext in {".png", ".jpg", ".jpeg", ".webp"}:
        mime = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}[ext]
        text = await extract_text_from_image(file_bytes, mime_type=mime)
    else:
        raise ValueError(f"Unsupported file type: {ext}")

    if not text or len(text.strip()) < 20:
        raise ValueError(
            "Could not extract meaningful text from the document. "
            "Please ensure the document is readable and try again."
        )

    logger.info("Extracted %d characters from %s", len(text), filename)
    return text
