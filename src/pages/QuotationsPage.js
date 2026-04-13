import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Receipt, Trash2, Download, Eye, Calendar, Package, Edit, Search } from 'lucide-react';
import { formatCurrency, formatDate } from '../lib/utils';
import { toast } from 'sonner';
import blackLogo from '../assets/blacktextlogo.png';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const emptyItem = {
  product_name: '',
  description: '',
  quantity: 1,
  unit_price: '',
  remarks: ''
};

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState([]);
  const [signatories, setSignatories] = useState([]);
  const [companySettings, setCompanySettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [previewDialog, setPreviewDialog] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [editingQuotation, setEditingQuotation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [formData, setFormData] = useState({
    client_name: '',
    client_address: '',
    client_mobile: '',
    validity_days: 30,
    terms: '',
    signatory_id: '',
    items: [{ ...emptyItem }]
  });

  const fetchData = async () => {
    try {
      const [quotationsRes, signatoriesRes, settingsRes] = await Promise.all([
        axios.get(`${API_URL}/quotations`, {
          params: {
            q: searchQuery || undefined,
            start_date: startDate || undefined,
            end_date: endDate || undefined
          }
        }),
        axios.get(`${API_URL}/signatories`),
        axios.get(`${API_URL}/settings/company`)
      ]);
      setQuotations(quotationsRes.data);
      setSignatories(signatoriesRes.data.filter(s => s.is_active));
      setCompanySettings(settingsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, startDate, endDate]);

  const calculateTotal = (items) => {
    return items.reduce((sum, item) => {
      const qty = parseInt(item.quantity) || 0;
      const price = parseFloat(item.unit_price) || 0;
      return sum + (qty * price);
    }, 0);
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { ...emptyItem }]
    });
  };

  const handleRemoveItem = (index) => {
    if (formData.items.length === 1) return;
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const resetForm = () => {
    setFormData({
      client_name: '',
      client_address: '',
      client_mobile: '',
      validity_days: 30,
      terms: '',
      signatory_id: '',
      items: [{ ...emptyItem }]
    });
    setEditingQuotation(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        signatory_id: formData.signatory_id || null,
        items: formData.items.map(item => ({
          ...item,
          quantity: parseInt(item.quantity) || 1,
          unit_price: parseFloat(item.unit_price) || 0
        }))
      };
      
      if (editingQuotation) {
        await axios.put(`${API_URL}/quotations/${editingQuotation.id}`, submitData);
        toast.success('Quotation updated successfully');
      } else {
        await axios.post(`${API_URL}/quotations`, submitData);
        toast.success('Quotation created successfully');
      }
      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('Failed to save quotation');
    }
  };

  const handleEdit = (quotation) => {
    setEditingQuotation(quotation);
    setFormData({
      client_name: quotation.client_name,
      client_address: quotation.client_address || '',
      client_mobile: quotation.client_mobile || '',
      validity_days: quotation.validity_days,
      terms: quotation.terms || '',
      signatory_id: quotation.signatory_id || '',
      items: quotation.items.map(item => ({
        product_name: item.product_name,
        description: item.description || '',
        quantity: item.quantity,
        unit_price: item.unit_price,
        remarks: item.remarks || ''
      }))
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quotation?')) return;
    try {
      await axios.delete(`${API_URL}/quotations/${id}`);
      toast.success('Quotation deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete quotation');
    }
  };

  const handleDownload = async (id) => {
    try {
      const response = await axios.get(`${API_URL}/quotations/${id}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `quotation_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Quotation downloaded');
    } catch (error) {
      toast.error('Failed to download quotation');
    }
  };

  const handlePreview = (quotation) => {
    setSelectedQuotation(quotation);
    setPreviewDialog(true);
  };

  const getSignatoryInfo = (signatoryId) => {
    return signatories.find(s => s.id === signatoryId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const grandTotal = calculateTotal(formData.items);

  return (
    <div className="space-y-6" data-testid="quotations-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Quotations</h1>
          <p className="text-slate-500 mt-1">Create and manage price quotations</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="btn-primary" data-testid="create-quotation-btn">
              <Plus className="h-4 w-4 mr-2" />
              New Quotation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">
                {editingQuotation ? 'Edit Quotation' : 'Create Quotation'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 mt-4">
              {/* Client Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Client Name *</Label>
                  <Input
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    required
                    data-testid="quotation-client-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Client Mobile</Label>
                  <Input
                    value={formData.client_mobile}
                    onChange={(e) => setFormData({ ...formData, client_mobile: e.target.value })}
                    data-testid="quotation-client-mobile"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Validity (Days)</Label>
                  <Input
                    type="number"
                    value={formData.validity_days}
                    onChange={(e) => setFormData({ ...formData, validity_days: parseInt(e.target.value) || 30 })}
                    min="1"
                    data-testid="quotation-validity"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Client Address</Label>
                <Input
                  value={formData.client_address}
                  onChange={(e) => setFormData({ ...formData, client_address: e.target.value })}
                  data-testid="quotation-client-address"
                />
              </div>

              {/* Items */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold">Items</Label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={handleAddItem}
                    data-testid="add-item-btn"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Item
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {formData.items.map((item, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-slate-600">Item #{index + 1}</span>
                        {formData.items.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8"
                            onClick={() => handleRemoveItem(index)}
                            data-testid={`remove-item-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs">Product Name *</Label>
                          <Input
                            value={item.product_name}
                            onChange={(e) => handleItemChange(index, 'product_name', e.target.value)}
                            required
                            data-testid={`item-name-${index}`}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">Description</Label>
                          <Input
                            value={item.description}
                            onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                            data-testid={`item-desc-${index}`}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">Quantity *</Label>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                            min="1"
                            required
                            data-testid={`item-qty-${index}`}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">Unit Price (BDT) *</Label>
                          <Input
                            type="number"
                            value={item.unit_price}
                            onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)}
                            min="0"
                            step="0.01"
                            required
                            data-testid={`item-price-${index}`}
                          />
                        </div>
                      </div>
                      <div className="mt-3 space-y-2">
                        <Label className="text-xs">Remarks</Label>
                        <Input
                          value={item.remarks}
                          onChange={(e) => handleItemChange(index, 'remarks', e.target.value)}
                          placeholder="Optional remarks"
                          data-testid={`item-remarks-${index}`}
                        />
                      </div>
                      <div className="mt-3 text-right">
                        <span className="text-sm text-slate-500">Subtotal: </span>
                        <span className="font-semibold text-slate-900">
                          {formatCurrency((parseInt(item.quantity) || 0) * (parseFloat(item.unit_price) || 0))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Grand Total */}
                <div className="flex justify-end">
                  <div className="bg-primary/10 px-6 py-3 rounded-lg">
                    <span className="text-lg font-semibold text-primary">
                      Grand Total: {formatCurrency(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Signatory Selection */}
              <div className="space-y-2">
                <Label>Authorized Signatory</Label>
                <Select
                  value={formData.signatory_id || 'none'}
                  onValueChange={(value) => setFormData({ ...formData, signatory_id: value === 'none' ? '' : value })}
                >
                  <SelectTrigger data-testid="quotation-signatory-select">
                    <SelectValue placeholder="Select signatory (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No signature</SelectItem>
                    {signatories.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name} - {s.designation}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Terms */}
              <div className="space-y-2">
                <Label>Terms & Conditions</Label>
                <Textarea
                  value={formData.terms}
                  onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                  placeholder="Enter terms and conditions..."
                  rows={3}
                  data-testid="quotation-terms"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="btn-primary" data-testid="submit-quotation-btn">
                  {editingQuotation ? 'Update' : 'Create'} Quotation
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by client, mobile, address, or product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="quotation-search-input"
              />
            </div>
            <div className="flex gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">Start Date</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  data-testid="quotation-start-date"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-500">End Date</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  data-testid="quotation-end-date"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quotations Grid */}
      {quotations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quotations.map((quotation) => (
            <Card 
              key={quotation.id} 
              className="border-slate-200 card-hover"
              data-testid={`quotation-card-${quotation.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Receipt className="h-5 w-5 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg font-semibold text-slate-900">
                      {quotation.client_name}
                    </CardTitle>
                    <p className="text-xs text-slate-500 mt-1 font-mono">
                      #{quotation.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Package className="h-4 w-4" />
                  <span>{quotation.items.length} item(s)</span>
                </div>
                
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-sm text-slate-500">Grand Total</p>
                  <p className="text-xl font-bold text-primary">
                    {formatCurrency(quotation.grand_total)}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Calendar className="h-3 w-3" />
                  Valid for {quotation.validity_days} days | {formatDate(quotation.created_at)}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handlePreview(quotation)}
                    data-testid={`preview-quotation-${quotation.id}`}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Preview
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(quotation)}
                    data-testid={`edit-quotation-${quotation.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(quotation.id)}
                    data-testid={`download-quotation-${quotation.id}`}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(quotation.id)}
                    data-testid={`delete-quotation-${quotation.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-slate-200">
          <CardContent className="py-16 text-center">
            <Receipt className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700 mb-2">No Quotations Yet</h3>
            <p className="text-slate-500 mb-6">Create your first quotation to get started</p>
            <Button onClick={() => setDialogOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Create Quotation
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Preview Dialog */}
      <Dialog open={previewDialog} onOpenChange={setPreviewDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Quotation Preview</DialogTitle>
          </DialogHeader>
          {selectedQuotation && (
            <div className="mt-4 p-8 bg-white border border-slate-200 rounded-lg shadow-inner">
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <img src={blackLogo} alt="Logo" className="h-12 w-auto mb-2" />
                  <h2 className="text-lg font-bold text-slate-900">{companySettings.company_name || 'URBAN SIGHT Real Estate LTD'}</h2>
                </div>
                <div className="text-right">
                  <h3 className="text-xl font-bold text-primary">QUOTATION</h3>
                  <p className="text-sm text-slate-500 font-mono">#{selectedQuotation.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-sm text-slate-500">{formatDate(selectedQuotation.created_at)}</p>
                </div>
              </div>

              {/* Client Info */}
              <div className="mb-6 p-4 bg-slate-50 rounded-lg">
                <p className="text-sm font-semibold text-slate-600 mb-2">Bill To:</p>
                <p className="font-medium text-slate-900">{selectedQuotation.client_name}</p>
                {selectedQuotation.client_address && (
                  <p className="text-slate-600">{selectedQuotation.client_address}</p>
                )}
                {selectedQuotation.client_mobile && (
                  <p className="text-slate-600">{selectedQuotation.client_mobile}</p>
                )}
              </div>

              {/* Items Table */}
              <table className="w-full mb-6">
                <thead>
                  <tr className="border-b-2 border-primary">
                    <th className="py-2 px-3 text-left text-xs font-bold text-slate-600 uppercase">#</th>
                    <th className="py-2 px-3 text-left text-xs font-bold text-slate-600 uppercase">Product</th>
                    <th className="py-2 px-3 text-left text-xs font-bold text-slate-600 uppercase">Description</th>
                    <th className="py-2 px-3 text-right text-xs font-bold text-slate-600 uppercase">Qty</th>
                    <th className="py-2 px-3 text-right text-xs font-bold text-slate-600 uppercase">Unit Price</th>
                    <th className="py-2 px-3 text-right text-xs font-bold text-slate-600 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedQuotation.items.map((item, index) => (
                    <tr key={index} className="border-b border-slate-100">
                      <td className="py-3 px-3 text-slate-600">{index + 1}</td>
                      <td className="py-3 px-3 font-medium text-slate-900">{item.product_name}</td>
                      <td className="py-3 px-3 text-slate-600">{item.description || '-'}</td>
                      <td className="py-3 px-3 text-right text-slate-900">{item.quantity}</td>
                      <td className="py-3 px-3 text-right text-slate-900">{formatCurrency(item.unit_price)}</td>
                      <td className="py-3 px-3 text-right font-medium text-slate-900">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-primary">
                    <td colSpan="5" className="py-3 px-3 text-right font-bold text-slate-900">
                      Grand Total:
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-xl text-primary">
                      {formatCurrency(selectedQuotation.grand_total)}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Validity */}
              <p className="text-sm text-slate-600 mb-4">
                <strong>Validity:</strong> This quotation is valid for {selectedQuotation.validity_days} days from the date of issue.
              </p>

              {/* Terms */}
              {selectedQuotation.terms && (
                <div className="mb-6">
                  <p className="text-sm font-semibold text-slate-600 mb-2">Terms & Conditions:</p>
                  <p className="text-sm text-slate-600 whitespace-pre-wrap">{selectedQuotation.terms}</p>
                </div>
              )}

              {/* Signature */}
              {selectedQuotation.signatory_id && getSignatoryInfo(selectedQuotation.signatory_id) && (
                <div className="mt-8">
                  {getSignatoryInfo(selectedQuotation.signatory_id).signature_image && (
                    <img 
                      src={getSignatoryInfo(selectedQuotation.signatory_id).signature_image}
                      alt="Signature"
                      className="h-12 object-contain mb-2"
                    />
                  )}
                  <p className="font-semibold">{getSignatoryInfo(selectedQuotation.signatory_id).name}</p>
                  <p className="text-sm text-slate-500">{getSignatoryInfo(selectedQuotation.signatory_id).designation}</p>
                </div>
              )}

              {/* Footer */}
              <div className="mt-8 pt-4 border-t border-slate-200 text-center">
                <p className="text-primary font-semibold">Thank you for your business!</p>
                <p className="text-xs text-slate-400 mt-2">
                  {companySettings.company_name || 'URBAN SIGHT Real Estate LTD'} | Email: {companySettings.email || 'info@urbansight.com'} | Phone: {companySettings.phone || '+880 1234 567890'}
                </p>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setPreviewDialog(false)}>
              Close
            </Button>
            {selectedQuotation && (
              <Button 
                className="btn-primary" 
                onClick={() => handleDownload(selectedQuotation.id)}
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
