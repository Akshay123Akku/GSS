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
  Grid
} from '@mui/material';

const InitiativeForm = ({ open, onClose, initiative, onSave, mode, programs }) => {
  // Helper to get today's date in yyyy-mm-dd format
  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Initialize with empty or existing data; auto-fill dates on add
  const [formData, setFormData] = useState({
    name: '',
    programID: '',
    linkToSSDLC: '',
    priority: 3, // default medium
    startDate: getTodayDate(),
    endDate: getTodayDate(),
    status: 'Roadmap',
  });

  // Sync formData when editing an existing initiative
  useEffect(() => {
    if (initiative) {
      setFormData({
        name: initiative.name || '',
        programID: initiative.programID || '',
        linkToSSDLC: initiative.linkToSSDLC || '',
        priority: initiative.priority || 3,
        startDate: initiative.startDate ? initiative.startDate.split('T')[0] : getTodayDate(),
        endDate: initiative.endDate ? initiative.endDate.split('T')[0] : getTodayDate(),
        status: initiative.status || 'Roadmap',
        initiativeID: initiative.initiativeID, // include ID for edit
      });
    } else {
      // Reset form for add mode with today's date
      setFormData({
        name: '',
        programID: '',
        linkToSSDLC: '',
        priority: 3,
        startDate: getTodayDate(),
        endDate: getTodayDate(),
        status: 'Roadmap',
      });
    }
  }, [initiative, open]); // also reset when dialog opens

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Validation: required fields except linkToSSDLC
  const isValid = formData.name.trim() !== '' && formData.programID !== '' && formData.priority && formData.startDate && formData.endDate && formData.status.trim() !== '';

  const handleSubmit = () => {
    if (!isValid) return; // extra safety
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mode === 'add' ? 'Add Initiative' : 'Edit Initiative'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Initiative Name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth required>
              <InputLabel>Program</InputLabel>
              <Select
                value={formData.programID}
                onChange={(e) => handleChange('programID', e.target.value)}
                label="Program"
              >
                {programs.map(program => (
                  <MenuItem key={program.programID} value={program.programID}>
                    {program.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Link to SSDLC (optional)"
              value={formData.linkToSSDLC}
              onChange={(e) => handleChange('linkToSSDLC', e.target.value)}
            />
          </Grid>
          <Grid item xs={4}>
            <FormControl fullWidth required>
              <InputLabel>Priority</InputLabel>
              <Select
                value={formData.priority}
                onChange={(e) => handleChange('priority', Number(e.target.value))}
                label="Priority"
              >
                <MenuItem value={1}>P1 - High</MenuItem>
                <MenuItem value={2}>P2 - Medium</MenuItem>
                <MenuItem value={3}>P3 - Low</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={4}>
            <FormControl fullWidth required>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                label="Status"
              >
                <MenuItem value="Roadmap">Roadmap</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Archived">Archived</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={4}></Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="date"
              label="Start Date"
              value={formData.startDate}
              onChange={(e) => handleChange('startDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
              required
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="date"
              label="End Date"
              value={formData.endDate}
              onChange={(e) => handleChange('endDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
              required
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

export default InitiativeForm;