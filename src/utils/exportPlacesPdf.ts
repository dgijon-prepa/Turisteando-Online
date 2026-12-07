import { jsPDF } from 'jspdf';
import { CancunPlace } from '../types/cancun';

function getAverageText(place: CancunPlace): string {
  if (place.reviews.length === 0) return 'Sin reseñas aún';
  const sum = place.reviews.reduce((acc, r) => acc + r.rating, 0);
  const avg = (sum / place.reviews.length).toFixed(1);
  return `${avg} / 5.0 (${place.reviews.length} ${
    place.reviews.length === 1 ? 'reseña' : 'reseñas'
  })`;
}

export function exportPlacesToPdf(
  places: CancunPlace[],
  activeCategory: string
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner (#010C59)
  doc.setFillColor(1, 12, 89);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Turisteando Online', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(
    'Lista de lugares en Cancún para consultar y dejar reseña',
    margin,
    21.5
  );

  const todayStr = new Date().toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  doc.setFontSize(8.5);
  doc.text(
    `Categoría: ${activeCategory}  ·  Sitios incluidos: ${places.length}  ·  Generado: ${todayStr}`,
    margin,
    28.5
  );

  let y = 44;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  places.forEach((place, index) => {
    const descLines = doc.splitTextToSize(place.description, contentWidth - 8);
    const estimatedHeight = 36 + descLines.length * 4.5 + (place.reviews.length > 0 ? 14 : 8);
    ensureSpace(Math.min(estimatedHeight, 85));

    // Place Title Bar (#02486E)
    doc.setFillColor(2, 72, 110);
    doc.roundedRect(margin, y, contentWidth, 9, 1.5, 1.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    const titleText = `${index + 1}. ${place.name}`;
    doc.text(titleText.slice(0, 62), margin + 3, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const ratingLabel = getAverageText(place);
    const ratingWidth = doc.getTextWidth(ratingLabel);
    doc.text(ratingLabel, pageWidth - margin - ratingWidth - 3, y + 6);

    y += 13;

    // Metadata
    doc.setTextColor(1, 12, 89);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(
      `Categoría: ${place.category}   |   Zona: ${place.zone}`,
      margin + 2,
      y
    );
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(8.5);
    doc.text(`Horario recomendado: ${place.recommendedHours}`, margin + 2, y);
    y += 5.5;

    // Description
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(9.5);
    for (const line of descLines) {
      ensureSpace(6);
      doc.text(line, margin + 2, y);
      y += 4.5;
    }

    y += 1.5;

    // Latest review snippet if available
    if (place.reviews.length > 0) {
      const latest = place.reviews[0];
      const snippet = `Última reseña (${latest.author}, ${latest.rating}/5): "${latest.comment}"`;
      const revLines = doc.splitTextToSize(snippet, contentWidth - 6);
      ensureSpace(revLines.length * 4.2 + 4);
      doc.setTextColor(2, 72, 110);
      doc.setFontSize(8.5);
      for (const line of revLines.slice(0, 3)) {
        doc.text(line, margin + 2, y);
        y += 4.2;
      }
    }

    // Printable note / review space
    ensureSpace(12);
    doc.setDrawColor(190, 205, 225);
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.text(
      'Tu calificación (1-5): [  ]   Reseña / notas: ____________________________________________________',
      margin + 2,
      y + 3
    );
    y += 8;

    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
  });

  // Footer page numbering
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.text(
      `Turisteando Online · Cancún, Quintana Roo · Página ${p} de ${totalPages}`,
      margin,
      pageHeight - 8
    );
  }

  doc.save('turisteando-online-lugares-cancun.pdf');
}
