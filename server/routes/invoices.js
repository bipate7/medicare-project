import express from 'express';
import * as invoiceController from '../controllers/invoiceController.js';
import { requireAuth } from '../lib/auth.js';

export const invoicesRouter = express.Router();

invoicesRouter.use(requireAuth);

invoicesRouter.get('/', invoiceController.getInvoices);
invoicesRouter.post('/', invoiceController.createInvoice);
invoicesRouter.get('/:id', invoiceController.getInvoiceById);
invoicesRouter.patch('/:id', invoiceController.updateInvoiceStatus);
invoicesRouter.delete('/:id', invoiceController.deleteInvoice);
