import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Box,
  Grid,
  Chip,
  IconButton,
  Collapse,
  Typography,
  Slider,
  Switch,
  FormControlLabel,
  Stack,
  Autocomplete,
  Fab,
} from '@mui/material';
import {
  Search,
  FilterList,
  Clear,
  LocationOn,
  TuneOutlined,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@mui/material/styles';

const SearchFilters = ({
  onFiltersChange,
  initialFilters = {},
  showAdvanced = false,
  onSearch,
  loading = false,
}) => {
  const theme = useTheme();
  const [filters, setFilters] = useState({
    searchQuery: '',
    location: '',
    propertyType: '',
    priceRange: [10000, 100000],
    bedrooms: '',
    bathrooms: '',
    furnished: '',
    postedBy: '',
    availableFor: '',
    verified: false,
    nearbyOnly: false,
    ...initialFilters,
  });

  const [expandedFilters, setExpandedFilters] = useState(false);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  // Location suggestions
  const locationSuggestions = [
    'Chennai, Tamil Nadu',
    'Coimbatore, Tamil Nadu',
    'Madurai, Tamil Nadu',
    'Salem, Tamil Nadu',
    'Trichy, Tamil Nadu',
    'Erode, Tamil Nadu',
    'Tirupur, Tamil Nadu',
    'Vellore, Tamil Nadu',
  ];

  // Property type options
  const propertyTypes = [
    'Independent House/Villa',
    'Residential Apartment',
    'Independent/Builder Floor',
    '1 RK/Studio Apartment',
  ];

  const furnishedOptions = ['Furnished', 'Semi-Furnished', 'Unfurnished'];
  const postedByOptions = ['Owner', 'Builder', 'Dealer'];
  const availableForOptions = ['Family', 'Single Men', 'Single Women', 'Company Lease'];

  // Count active filters
  useEffect(() => {
    const count = Object.entries(filters).reduce((acc, [key, value]) => {
      if (key === 'priceRange') {
        if (value[0] !== 10000 || value[1] !== 100000) acc += 1;
      } else if (value && value !== '' && value !== false) {
        acc += 1;
      }
      return acc;
    }, 0);
    setActiveFiltersCount(count);
  }, [filters]);

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    onFiltersChange && onFiltersChange(newFilters);
  };

  const handlePriceRangeChange = (event, newValue) => {
    handleFilterChange('priceRange', newValue);
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      searchQuery: '',
      location: '',
      propertyType: '',
      priceRange: [10000, 100000],
      bedrooms: '',
      bathrooms: '',
      furnished: '',
      postedBy: '',
      availableFor: '',
      verified: false,
      nearbyOnly: false,
    };
    setFilters(clearedFilters);
    onFiltersChange && onFiltersChange(clearedFilters);
  };

  const handleSearch = () => {
    onSearch && onSearch(filters);
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  const formatPriceLabel = (value) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    return `₹${(value / 1000)}K`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card
        sx={{
          mb: 3,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <CardContent sx={{ p: 3 }}>
          {/* Main Search Bar */}
          <Box sx={{ mb: expandedFilters ? 3 : 2 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search by location, property type, or keywords..."
                  value={filters.searchQuery}
                  onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                  onKeyPress={handleKeyPress}
                  InputProps={{
                    startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Autocomplete
                  value={filters.location}
                  onChange={(event, newValue) => handleFilterChange('location', newValue)}
                  options={locationSuggestions}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Select location"
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: <LocationOn sx={{ mr: 1, color: 'text.secondary' }} />,
                      }}
                    />
                  )}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      background: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={2}>
                <Stack direction="row" spacing={1} sx={{ height: '100%' }}>
                  <Button
                    variant="contained"
                    onClick={handleSearch}
                    disabled={loading}
                    startIcon={<Search />}
                    sx={{
                      px: 3,
                      py: 1.75,
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      minWidth: 'auto',
                      flexShrink: 0,
                    }}
                  >
                    Search
                  </Button>
                  
                  <IconButton
                    onClick={() => setExpandedFilters(!expandedFilters)}
                    sx={{
                      bgcolor: activeFiltersCount > 0 ? 'primary.light' : 'grey.100',
                      color: activeFiltersCount > 0 ? 'white' : 'text.secondary',
                      borderRadius: 3,
                      px: 2,
                      position: 'relative',
                    }}
                  >
                    <TuneOutlined />
                    {activeFiltersCount > 0 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: -4,
                          right: -4,
                          bgcolor: 'error.main',
                          color: 'white',
                          borderRadius: '50%',
                          width: 20,
                          height: 20,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {activeFiltersCount}
                      </Box>
                    )}
                  </IconButton>
                </Stack>
              </Grid>
            </Grid>
          </Box>

          {/* Advanced Filters */}
          <AnimatePresence>
            {expandedFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ overflow: 'hidden' }}
              >
                <Box sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Grid container spacing={3}>
                    {/* Property Type */}
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Property Type</InputLabel>
                        <Select
                          value={filters.propertyType}
                          label="Property Type"
                          onChange={(e) => handleFilterChange('propertyType', e.target.value)}
                        >
                          <MenuItem value="">All Types</MenuItem>
                          {propertyTypes.map((type) => (
                            <MenuItem key={type} value={type}>
                              {type}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Bedrooms */}
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Bedrooms</InputLabel>
                        <Select
                          value={filters.bedrooms}
                          label="Bedrooms"
                          onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
                        >
                          <MenuItem value="">Any</MenuItem>
                          <MenuItem value="1">1 BHK</MenuItem>
                          <MenuItem value="2">2 BHK</MenuItem>
                          <MenuItem value="3">3 BHK</MenuItem>
                          <MenuItem value="4+">4+ BHK</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Bathrooms */}
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Bathrooms</InputLabel>
                        <Select
                          value={filters.bathrooms}
                          label="Bathrooms"
                          onChange={(e) => handleFilterChange('bathrooms', e.target.value)}
                        >
                          <MenuItem value="">Any</MenuItem>
                          <MenuItem value="1">1</MenuItem>
                          <MenuItem value="2">2</MenuItem>
                          <MenuItem value="3">3</MenuItem>
                          <MenuItem value="4+">4+</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Furnished */}
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth>
                        <InputLabel>Furnished</InputLabel>
                        <Select
                          value={filters.furnished}
                          label="Furnished"
                          onChange={(e) => handleFilterChange('furnished', e.target.value)}
                        >
                          <MenuItem value="">Any</MenuItem>
                          {furnishedOptions.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Price Range */}
                    <Grid item xs={12} md={6}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Price Range (Monthly Rent)
                      </Typography>
                      <Box sx={{ px: 2 }}>
                        <Slider
                          value={filters.priceRange}
                          onChange={handlePriceRangeChange}
                          valueLabelDisplay="active"
                          valueLabelFormat={formatPriceLabel}
                          min={5000}
                          max={200000}
                          step={5000}
                          sx={{
                            color: 'primary.main',
                            '& .MuiSlider-thumb': {
                              width: 20,
                              height: 20,
                            },
                            '& .MuiSlider-track': {
                              height: 4,
                            },
                            '& .MuiSlider-rail': {
                              height: 4,
                            },
                          }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            {formatPriceLabel(filters.priceRange[0])}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatPriceLabel(filters.priceRange[1])}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Additional Filters */}
                    <Grid item xs={12} md={6}>
                      <Stack spacing={2}>
                        <FormControl fullWidth>
                          <InputLabel>Posted By</InputLabel>
                          <Select
                            value={filters.postedBy}
                            label="Posted By"
                            onChange={(e) => handleFilterChange('postedBy', e.target.value)}
                          >
                            <MenuItem value="">Any</MenuItem>
                            {postedByOptions.map((option) => (
                              <MenuItem key={option} value={option}>
                                {option}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>

                        <FormControl fullWidth>
                          <InputLabel>Available For</InputLabel>
                          <Select
                            value={filters.availableFor}
                            label="Available For"
                            onChange={(e) => handleFilterChange('availableFor', e.target.value)}
                          >
                            <MenuItem value="">Any</MenuItem>
                            {availableForOptions.map((option) => (
                              <MenuItem key={option} value={option}>
                                {option}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Stack>
                    </Grid>

                    {/* Toggle Options */}
                    <Grid item xs={12}>
                      <Stack direction="row" spacing={3}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={filters.verified}
                              onChange={(e) => handleFilterChange('verified', e.target.checked)}
                              color="primary"
                            />
                          }
                          label="Verified properties only"
                        />
                        
                        <FormControlLabel
                          control={
                            <Switch
                              checked={filters.nearbyOnly}
                              onChange={(e) => handleFilterChange('nearbyOnly', e.target.checked)}
                              color="primary"
                            />
                          }
                          label="Show nearby properties (5km)"
                        />
                      </Stack>
                    </Grid>

                    {/* Action Buttons */}
                    <Grid item xs={12}>
                      <Stack direction="row" spacing={2} justifyContent="flex-end">
                        <Button
                          variant="outlined"
                          onClick={clearAllFilters}
                          startIcon={<Clear />}
                          disabled={activeFiltersCount === 0}
                        >
                          Clear All Filters
                        </Button>
                        
                        <Button
                          variant="contained"
                          onClick={handleSearch}
                          disabled={loading}
                          startIcon={<Search />}
                        >
                          Apply Filters
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>
                </Box>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Filters Display */}
          <AnimatePresence>
            {activeFiltersCount > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Active filters ({activeFiltersCount}):
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {Object.entries(filters).map(([key, value]) => {
                      if (key === 'priceRange' && (value[0] !== 10000 || value[1] !== 100000)) {
                        return (
                          <Chip
                            key={key}
                            label={`Price: ${formatPriceLabel(value[0])} - ${formatPriceLabel(value[1])}`}
                            onDelete={() => handleFilterChange('priceRange', [10000, 100000])}
                            color="primary"
                            variant="outlined"
                          />
                        );
                      } else if (value && value !== '' && value !== false && key !== 'priceRange') {
                        return (
                          <Chip
                            key={key}
                            label={`${key}: ${value === true ? 'Yes' : value}`}
                            onDelete={() => handleFilterChange(key, key === 'verified' || key === 'nearbyOnly' ? false : '')}
                            color="primary"
                            variant="outlined"
                          />
                        );
                      }
                      return null;
                    })}
                  </Box>
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default SearchFilters;