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

const DemandForm = ({
  open,
  onClose,
  demand,
  onSave,
  mode,
  programs = [],
  competencies = [],
  engineers = [],
}) => {
  // Initialize form data with defaults or existing demand for edit
  const [formData, setFormData] = useState({
    name: '',
    programID: '',
    competencyID: '',
    engineerID: '',
    priority: 3, // default medium priority (1=High,2=Medium,3=Low)
    startDate: '',
    endDate: '',
    status: 'Open',
  });

  // Helper: format date to yyyy-mm-dd
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return dateStr.split('T')[0];
  };

  useEffect(() => {
    if (demand) {
      setFormData({
        name: demand.name || '',
        programID: demand.programID || '',
        competencyID: demand.competencyID || '',
        engineerID: demand.engineerID || '',
        priority: demand.priority || 3,
        startDate: formatDate(demand.startDate),
        endDate: formatDate(demand.endDate),
        status: demand.status || 'Open',
        demandID: demand.demandID, // for edit
      });
    } else {
      // Reset form to defaults on add mode
      setFormData({
        name: '',
        programID: '',
        competencyID: '',
        engineerID: '',
        priority: 3,
        startDate: '',
        endDate: '',
        status: 'Open',
      });
    }
  }, [demand, open]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Validation: require all except endDate (optional)
  const isValid =
    formData.name.trim() !== '' &&
    formData.programID !== '' &&
    formData.competencyID !== '' &&
    formData.engineerID !== '' &&
    formData.priority &&
    formData.startDate !== '' &&
    formData.status.trim() !== '';

  const handleSubmit = () => {
    if (!isValid) return;
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mode === 'add' ? 'Add Demand' : 'Edit Demand'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Demand Name */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Demand Name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
            />
          </Grid>

          {/* Program */}
          <Grid item xs={6}>
            <FormControl fullWidth required>
              <InputLabel>Program</InputLabel>
              <Select
                value={formData.programID}
                onChange={(e) => handleChange('programID', e.target.value)}
                label="Program"
              >
                {programs.map(prog => (
                  <MenuItem key={prog.programID} value={prog.programID}>
                    {prog.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Competency */}
          <Grid item xs={6}>
            <FormControl fullWidth required>
              <InputLabel>Competency</InputLabel>
              <Select
                value={formData.competencyID}
                onChange={(e) => handleChange('competencyID', e.target.value)}
                label="Competency"
              >
                {competencies.map(comp => (
                  <MenuItem key={comp.competencyID} value={comp.competencyID}>
                    {comp.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Engineer */}
          <Grid item xs={6}>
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

          {/* Priority */}
          <Grid item xs={6}>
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

          {/* Start Date */}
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

          {/* End Date */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="date"
              label="End Date"
              value={formData.endDate}
              onChange={(e) => handleChange('endDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Status */}
          <Grid item xs={12}>
            <FormControl fullWidth required>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                label="Status"
              >
                <MenuItem value="Open">Open</MenuItem>
                <MenuItem value="In Progress">In Progress</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="On Hold">On Hold</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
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

export default DemandForm;