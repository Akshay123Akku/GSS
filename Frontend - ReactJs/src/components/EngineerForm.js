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

const EngineerForm = ({ open, onClose, engineer, onSave, mode, competencies }) => {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    competencyID: '',
    pillar: '',
  });

  // Update formData when editing or opening dialog
  useEffect(() => {
    if (engineer) {
      setFormData({
        name: engineer.name || '',
        location: engineer.location || '',
        competencyID: engineer.competency?.competencyID || '',
        pillar: engineer.competency?.pillar || '',
        engineerID: engineer.engineerID,
      });
    } else {
      setFormData({
        name: '',
        location: '',
        competencyID: '',
        pillar: '',
      });
    }
  }, [engineer, open]);

  // Update pillar automatically when competencyID changes
  useEffect(() => {
    if (formData.competencyID) {
      const selectedCompetency = competencies.find(c => c.competencyID === formData.competencyID);
      setFormData(prev => ({
        ...prev,
        pillar: selectedCompetency ? selectedCompetency.pillar : '',
      }));
    } else {
      setFormData(prev => ({ ...prev, pillar: '' }));
    }
  }, [formData.competencyID, competencies]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Validation: all fields required except pillar is auto-set and read-only
  const isValid = formData.name.trim() !== '' && formData.location !== '' && formData.competencyID !== '';

  const handleSubmit = () => {
    if (!isValid) return;
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{mode === 'add' ? 'Add Engineer' : 'Edit Engineer'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Engineer Name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
            />
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth required>
              <InputLabel>Location</InputLabel>
              <Select
                value={formData.location}
                onChange={(e) => handleChange('location', e.target.value)}
                label="Location"
              >
                <MenuItem value="US">US</MenuItem>
                <MenuItem value="India">India</MenuItem>
                <MenuItem value="Uruguay">UK</MenuItem>
                <MenuItem value="Argentina">Canada</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            {/* Pillar is read-only, shown as disabled TextField */}
            <TextField
              fullWidth
              label="Pillar"
              value={formData.pillar}
              disabled
              InputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={12}>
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

export default EngineerForm;