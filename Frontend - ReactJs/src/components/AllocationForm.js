import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
} from '@mui/material';

const AllocationForm = ({
  open,
  onClose,
  allocation,
  onSave,
  mode,
  initiatives = [],
  engineers = [],
}) => {
  const [formData, setFormData] = useState({
    initiativeID: '',
    engineerID: '',
    allocationData: '', // e.g. 0.5 for 50%
    year: '',
    month: '',
  });

  // Get current year and month (1-12)
  const getCurrentYear = () => new Date().getFullYear();
  const getCurrentMonth = () => new Date().getMonth() + 1;

  useEffect(() => {
    if (allocation) {
      setFormData({
        initiativeID: allocation.initiativeID || '',
        engineerID: allocation.engineerID || '',
        allocationData:
          allocation.allocationData !== undefined
            ? allocation.allocationData.toString()
            : '',
        year: allocation.year ? allocation.year.toString() : getCurrentYear().toString(),
        month: allocation.month ? allocation.month.toString() : getCurrentMonth().toString(),
        allocationID: allocation.allocationID,
      });
    } else if (open) {
      setFormData({
        initiativeID: '',
        engineerID: '',
        allocationData: '',
        year: getCurrentYear().toString(),
        month: getCurrentMonth().toString(),
      });
    }
  }, [allocation, open]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Validate required fields and allocationData is a positive number <= 1 (or adjust as needed)
  const isValid =
    formData.initiativeID !== '' &&
    formData.engineerID !== '' &&
    formData.year !== '' &&
    formData.month !== '' &&
    formData.allocationData !== '' &&
    !isNaN(parseFloat(formData.allocationData)) &&
    parseFloat(formData.allocationData) > 0 &&
    parseFloat(formData.allocationData) <= 1;

  // Generate year options (e.g. current year ± 5 years)
  const currentYear = getCurrentYear();
  const yearOptions = [];
  for (let y = currentYear - 5; y <= currentYear + 5; y++) {
    yearOptions.push(y.toString());
  }

  // Month options 1-12 with names
  const monthOptions = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  const handleSubmit = () => {
    if (!isValid) return;
    onSave({
      ...formData,
      allocationData: parseFloat(formData.allocationData),
      year: parseInt(formData.year, 10),
      month: parseInt(formData.month, 10),
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{mode === 'add' ? 'Add Allocation' : 'Edit Allocation'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Initiative */}
          <Grid item xs={12}>
            <FormControl fullWidth required>
              <InputLabel>Initiative</InputLabel>
              <Select
                value={formData.initiativeID}
                onChange={(e) => handleChange('initiativeID', e.target.value)}
                label="Initiative"
              >
                {initiatives.map(init => (
                  <MenuItem key={init.initiativeID} value={init.initiativeID}>
                    {init.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Engineer */}
          <Grid item xs={12}>
            <FormControl fullWidth required>
              <InputLabel>Engineer</InputLabel>
              <Select
                value={formData.engineerID}
                onChange={(e) => handleChange('engineerID', e.target.value)}
                label="Engineer"
              >
                {engineers.map(eng => (
                  <MenuItem key={eng.engineerID} value={eng.engineerID}>
                    {eng.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Year */}
          <Grid item xs={6}>
            <FormControl fullWidth required>
              <InputLabel>Year</InputLabel>
              <Select
                value={formData.year}
                onChange={(e) => handleChange('year', e.target.value)}
                label="Year"
              >
                {yearOptions.map(y => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Month */}
          <Grid item xs={6}>
            <FormControl fullWidth required>
              <InputLabel>Month</InputLabel>
              <Select
                value={formData.month}
                onChange={(e) => handleChange('month', e.target.value)}
                label="Month"
              >
                {monthOptions.map(m => (
                  <MenuItem key={m.value} value={m.value}>
                    {m.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Allocation Data */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Allocation (e.g. 0.5 for 50%)"
              value={formData.allocationData}
              onChange={(e) => handleChange('allocationData', e.target.value)}
              required
              type="number"
              inputProps={{
                step: '0.01',
                min: '0',
                max: '1',
              }}
              helperText="Enter a number between 0 and 1"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={!isValid}>
          {mode === 'add' ? 'Add' : 'Update'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AllocationForm;