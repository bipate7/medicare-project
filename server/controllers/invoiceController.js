import { Invoice } from '../models/Invoice.js';

export const getInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.findAll(req.user.userId);
        res.json(invoices);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const createInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.create({ ...req.body, userId: req.user.userId });
        res.status(201).json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getInvoiceById = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id, req.user.userId);
        if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateInvoiceStatus = async (req, res) => {
    try {
        const invoice = await Invoice.updateStatus(req.params.id, req.user.userId, req.body.status);
        if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteInvoice = async (req, res) => {
    try {
        const success = await Invoice.delete(req.params.id, req.user.userId);
        if (!success) return res.status(404).json({ error: 'Invoice not found' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
