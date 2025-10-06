import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Divider,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Home as HomeIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  AccountBalance as AccountBalanceIcon,
  CreditCard as CreditCardIcon
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { createPurchaseRequest } from '../utils/notificationSystem';
import { toast } from 'react-hot-toast';

const EnhancedPurchaseModal = ({ open, onClose, property }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    buyerName: user?.name || '',
    buyerEmail: user?.email || '',
    buyerPhone: '',
    buyerAddress: '',
    paymentMethod: '',
    financingType: 'cash',
    downPayment: '',
    preApprovalAmount: '',
    loanProvider: '',
    additionalNotes: '',
    urgency: 'normal'
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateStep = (currentStep) => {
    const newErrors = {};
    
    switch (currentStep) {
      case 1:
        if (!formData.buyerName.trim()) newErrors.buyerName = 'Name is required';
        if (!formData.buyerEmail.trim()) newErrors.buyerEmail = 'Email is required';
        if (!formData.buyerPhone.trim()) newErrors.buyerPhone = 'Phone is required';
        if (!formData.buyerAddress.trim()) newErrors.buyerAddress = 'Address is required';
        break;
      
      case 2:
        if (!formData.paymentMethod) newErrors.paymentMethod = 'Payment method is required';
        if (formData.financingType === 'loan') {
          if (!formData.preApprovalAmount) newErrors.preApprovalAmount = 'Pre-approval amount is required';
          if (!formData.loanProvider) newErrors.loanProvider = 'Loan provider is required';
        }
        if (formData.financingType === 'partial' && !formData.downPayment) {
          newErrors.downPayment = 'Down payment is required';
        }
        break;
      default:
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(step)) return;

    setLoading(true);
    
    try {
      const purchaseData = {
        property: {
          id: property.id,
          title: property.title,
          price: property.price,
          owner_id: property.owner_id,
          address: property.address,
          image: property.image
        },
        buyer: {
          userId: user?.id,
          name: formData.buyerName,
          email: formData.buyerEmail,
          phone: formData.buyerPhone,
          address: formData.buyerAddress
        },
        purchase: {
          paymentMethod: formData.paymentMethod,
          financingType: formData.financingType,
          downPayment: formData.downPayment,
          preApprovalAmount: formData.preApprovalAmount,
          loanProvider: formData.loanProvider,
          additionalNotes: formData.additionalNotes,
          urgency: formData.urgency
        }
      };

      createPurchaseRequest(purchaseData);
      
      toast.success('🎉 Purchase request submitted successfully!', {
        duration: 4000,
        style: {
          background: '#4caf50',
          color: 'white'
        }
      });

      // Close modal after brief delay
      setTimeout(() => {
        onClose();
        setStep(1);
        setFormData({
          buyerName: user?.name || '',
          buyerEmail: user?.email || '',
          buyerPhone: '',
          buyerAddress: '',
          paymentMethod: '',
          financingType: 'cash',
          downPayment: '',
          preApprovalAmount: '',
          loanProvider: '',
          additionalNotes: '',
          urgency: 'normal'
        });
      }, 1500);

    } catch (error) {
      console.error('Purchase request failed:', error);
      toast.error('Failed to submit purchase request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <PersonIcon sx={{ mr: 1 }} />
        Personal Information
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Full Name"
            value={formData.buyerName}
            onChange={handleChange('buyerName')}
            error={!!errors.buyerName}
            helperText={errors.buyerName}
            InputProps={{
              startAdornment: <PersonIcon sx={{ mr: 1, color: 'action.active' }} />
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={formData.buyerEmail}
            onChange={handleChange('buyerEmail')}
            error={!!errors.buyerEmail}
            helperText={errors.buyerEmail}
            InputProps={{
              startAdornment: <EmailIcon sx={{ mr: 1, color: 'action.active' }} />
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Phone Number"
            value={formData.buyerPhone}
            onChange={handleChange('buyerPhone')}
            error={!!errors.buyerPhone}
            helperText={errors.buyerPhone}
            InputProps={{
              startAdornment: <PhoneIcon sx={{ mr: 1, color: 'action.active' }} />
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Request Urgency</InputLabel>
            <Select
              value={formData.urgency}
              onChange={handleChange('urgency')}
              label="Request Urgency"
            >
              <MenuItem value="low">Low Priority</MenuItem>
              <MenuItem value="normal">Normal</MenuItem>
              <MenuItem value="high">High Priority</MenuItem>
              <MenuItem value="urgent">Urgent</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Current Address"
            multiline
            rows={3}
            value={formData.buyerAddress}
            onChange={handleChange('buyerAddress')}
            error={!!errors.buyerAddress}
            helperText={errors.buyerAddress}
          />
        </Grid>
      </Grid>
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <CreditCardIcon sx={{ mr: 1 }} />
        Payment & Financing
      </Typography>
      
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <FormControl fullWidth error={!!errors.paymentMethod}>
            <InputLabel>Payment Method</InputLabel>
            <Select
              value={formData.paymentMethod}
              onChange={handleChange('paymentMethod')}
              label="Payment Method"
            >
              <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
              <MenuItem value="certified_check">Certified Check</MenuItem>
              <MenuItem value="wire_transfer">Wire Transfer</MenuItem>
              <MenuItem value="mortgage">Mortgage</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        
        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel>Financing Type</InputLabel>
            <Select
              value={formData.financingType}
              onChange={handleChange('financingType')}
              label="Financing Type"
            >
              <MenuItem value="cash">Full Cash Payment</MenuItem>
              <MenuItem value="loan">Pre-approved Loan</MenuItem>
              <MenuItem value="partial">Partial Payment + Financing</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {formData.financingType === 'partial' && (
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Down Payment Amount"
              type="number"
              value={formData.downPayment}
              onChange={handleChange('downPayment')}
              error={!!errors.downPayment}
              helperText={errors.downPayment}
              InputProps={{
                startAdornment: '$'
              }}
            />
          </Grid>
        )}

        {formData.financingType === 'loan' && (
          <>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Pre-approval Amount"
                type="number"
                value={formData.preApprovalAmount}
                onChange={handleChange('preApprovalAmount')}
                error={!!errors.preApprovalAmount}
                helperText={errors.preApprovalAmount}
                InputProps={{
                  startAdornment: '$'
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Loan Provider"
                value={formData.loanProvider}
                onChange={handleChange('loanProvider')}
                error={!!errors.loanProvider}
                helperText={errors.loanProvider}
                InputProps={{
                  startAdornment: <AccountBalanceIcon sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </Grid>
          </>
        )}

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Additional Notes"
            multiline
            rows={3}
            value={formData.additionalNotes}
            onChange={handleChange('additionalNotes')}
            placeholder="Any additional information or special requests..."
          />
        </Grid>
      </Grid>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
    >
      <Typography variant="h6" gutterBottom>
        Review & Confirm Purchase Request
      </Typography>
      
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" color="primary" gutterBottom>
            Property Details
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <CardMedia
                component="img"
                height="120"
                image={property?.image || '/placeholder-property.jpg'}
                alt={property?.title}
                sx={{ borderRadius: 1 }}
              />
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography variant="h6">{property?.title}</Typography>
              <Typography color="text.secondary" gutterBottom>
                {property?.address}
              </Typography>
              <Chip
                label={`$${property?.price?.toLocaleString()}`}
                color="success"
                variant="outlined"
                size="large"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" color="primary" gutterBottom>
            Buyer Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2">Name</Typography>
              <Typography>{formData.buyerName}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2">Email</Typography>
              <Typography>{formData.buyerEmail}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2">Phone</Typography>
              <Typography>{formData.buyerPhone}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2">Urgency</Typography>
              <Chip 
                label={formData.urgency.charAt(0).toUpperCase() + formData.urgency.slice(1)}
                color={formData.urgency === 'urgent' ? 'error' : formData.urgency === 'high' ? 'warning' : 'default'}
                size="small"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" color="primary" gutterBottom>
            Payment Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2">Payment Method</Typography>
              <Typography>{formData.paymentMethod.replace('_', ' ').toUpperCase()}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2">Financing Type</Typography>
              <Typography>{formData.financingType.charAt(0).toUpperCase() + formData.financingType.slice(1)}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Alert severity="info" sx={{ mt: 2 }}>
        <Typography variant="body2">
          Your purchase request will be sent to the property owner and administrators for review. 
          You will receive notifications about the status of your request.
        </Typography>
      </Alert>
    </motion.div>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <HomeIcon sx={{ mr: 1, color: 'primary.main' }} />
            Purchase Request
          </Box>
          <Chip
            label={`Step ${step} of 3`}
            color="primary"
            size="small"
          />
        </Box>
        <Divider sx={{ mt: 1 }} />
      </DialogTitle>
      
      <DialogContent sx={{ py: 2 }}>
        <AnimatePresence mode="wait">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </AnimatePresence>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        {step > 1 && (
          <Button onClick={handleBack} disabled={loading}>
            Back
          </Button>
        )}
        {step < 3 ? (
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={loading}
          >
            Next
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {loading ? 'Submitting...' : 'Submit Request'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default EnhancedPurchaseModal;