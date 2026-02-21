import PDFDocument from 'pdfkit';
import Prescription from '../models/Prescription.js';
import User from '../models/User.js';

export async function generatePrescriptionPdf(prescriptionId) {
  const prescription = await Prescription.findById(prescriptionId)
    .populate('patient', 'name')
    .populate('doctor', 'name specialization');
  if (!prescription) return null;

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  const chunks = [];
  doc.on('data', chunk => chunks.push(chunk));
  doc.on('end', () => {});

  doc.fontSize(20).text('Prescription', { align: 'center' });
  doc.moveDown();
  doc.fontSize(10)
    .text(`Patient: ${prescription.patient?.name || 'N/A'}`, { continued: false })
    .text(`Date: ${prescription.date.toLocaleDateString()}`, { continued: false })
    .text(`Doctor: ${prescription.doctor?.name || 'N/A'} - ${prescription.doctor?.specialization || ''}`, { continued: false });
  doc.moveDown();
  doc.text('Medications:', { underline: true });
  prescription.medications.forEach((m, i) => {
    doc.text(`${i + 1}. ${m.name} - ${m.dosage}${m.frequency ? `, ${m.frequency}` : ''}${m.duration ? ` for ${m.duration}` : ''}`);
    if (m.instructions) doc.text(`   ${m.instructions}`, { indent: 20 });
  });
  if (prescription.notes) {
    doc.moveDown();
    doc.text('Notes: ' + prescription.notes);
  }
  doc.end();

  return new Promise(resolve => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });
}
