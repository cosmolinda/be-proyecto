import { BankingApiService } from '../services/api.service.js';
import { showToast } from '../components/toast.js';

export function exportStatementToExcel(items, month) {
  if (typeof XLSX === 'undefined') {
    showToast('Librería no disponible', 'No se pudo cargar el exportador Excel.', 'alert');
    return;
  }

  const rows = [
    ['VISTA PREVIA · NO ES UN ESTADO DE CUENTA BANCARIO REAL'],
    ['BANCO EQUILIBRIO - ESTADO DE CUENTA CORRIENTE'],
    ['Titular', BankingApiService.state.userName, 'ID de cliente', BankingApiService.state.userId],
    ['Cuenta Corriente', BankingApiService.state.accountNumber, 'Período', month],
    ['Saldo Disponible', BankingApiService.state.balance],
    [],
    ['Fecha', 'Descripción', 'Categoría', 'Tipo', 'Monto ($)']
  ];

  items.forEach(m => {
    rows.push([
      m.date,
      m.desc,
      m.category,
      m.type === 'in' ? 'Abono' : 'Cargo',
      m.type === 'in' ? m.amount : -m.amount
    ]);
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 14 }, { wch: 42 }, { wch: 18 }, { wch: 12 }, { wch: 16 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Estado de Cuenta');
  XLSX.writeFile(wb, `Cartola_Banco_Equilibrio_${month}.xlsx`);

  showToast('Excel Descargado', `Archivo Cartola_Banco_Equilibrio_${month}.xlsx generado.`);
}

export function exportReceiptToExcel(receipt) {
  if (!receipt || typeof XLSX === 'undefined') return;

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([
    ['VISTA PREVIA · NO ACREDITA UNA TRANSFERENCIA BANCARIA'],
    ['COMPROBANTE DE TRANSFERENCIA - BANCO EQUILIBRIO'],
    ['Operación', receipt.opId],
    ['Fecha', receipt.date],
    ['Origen', receipt.origin],
    ['Destinatario', receipt.recipient.name],
    ['Banco', receipt.recipient.bank],
    ['Cuenta Destino', receipt.recipient.account],
    ['Monto ($)', receipt.amount],
    ['Glosa', receipt.memo]
  ]);
  XLSX.utils.book_append_sheet(wb, ws, 'Comprobante');
  XLSX.writeFile(wb, `Comprobante_${receipt.opId}.xlsx`);
  showToast('Comprobante Guardado', `Archivo Comprobante_${receipt.opId}.xlsx descargado.`);
}
