import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tab,
  Tabs
} from '@mui/material';
import { Add, Business, People, Work } from '@mui/icons-material';
import axios from 'axios';

const EmployerDashboard = () => {
const user = JSON.parse(localStorage.getItem("user"));  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [newJobDialog, setNewJobDialog] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [companyName, setCompanyName] = useState("");
const [website, setWebsite] = useState("");
const [industry, setIndustry] = useState("");
const [companySize, setCompanySize] = useState("");
const [foundedYear, setFoundedYear] = useState("");
const [linkedinPage, setLinkedinPage] = useState("");
const [companyLocation, setCompanyLocation] = useState("");
const [description, setDescription] = useState("");
const [isEditing, setIsEditing] = useState(false);
const [companyLogo, setCompanyLogo] = useState("");
const [coverImage, setCoverImage] = useState("");

  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    requirements: '',
    salary: { min: '', max: '', currency: 'USD' },
    jobType: 'Full-time',
    category: 'IT',
    experience: 'Entry Level'
  });

  const handleLogoUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await axios.post(
      `http://127.0.0.1:8000/employer/upload-logo/${user._id}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    setCompanyLogo(res.data.logo);
    alert("Logo uploaded!");

  } catch (error) {
    console.error(error);
  }
};

const handleCoverUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await axios.post(
      `http://127.0.0.1:8000/employer/upload-cover/${user._id}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    setCoverImage(res.data.coverImage);
    alert("Cover uploaded!");

  } catch (error) {
    console.error(error);
  }
};
  // useCallback hooks to stabilize dependencies
  const fetchEmployerJobs = useCallback(async () => {
  try {
    console.log("TOKEN:", localStorage.getItem("token"));
    console.log("HEADER:", `Bearer ${localStorage.getItem("token")}`);

    const response = await axios.get(
      'http://127.0.0.1:8000/api/jobs/my',
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const jobsData = response.data.jobs || response.data || []; // ✅ FIX

    setJobs(jobsData);
  } catch (error) {
    console.error('Error fetching jobs:', error);
  }
}, []);

 const fetchApplications = useCallback(async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/jobs/my',
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    const jobsData = response.data.jobs || response.data || []; // ✅ FIX

    const allApplications = jobsData.flatMap(job =>
      (job.applications || []).map(app => ({
        ...app,
        jobTitle: job.title
      }))
    );

    setApplications(allApplications);
  } catch (error) {
    console.error('Error fetching applications:', error);
  }
}, []);

  useEffect(() => {
    fetchEmployerJobs();
    fetchApplications();
  }, [fetchEmployerJobs, fetchApplications]);

  useEffect(() => {
  const fetchCompanyProfile = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/employer/company-profile/${user._id}`
      );

      const data = res.data;

      setCompanyName(data.companyName || "");
      setWebsite(data.website || "");
      setIndustry(data.industry || "");
      setCompanySize(data.companySize || "");
      setFoundedYear(data.foundedYear || "");
      setLinkedinPage(data.linkedinPage || "");
      setCompanyLocation(data.location || "");
      setDescription(data.description || "");

    } catch (err) {
      console.log("No company profile yet");
    }
  };

  if (user?._id) fetchCompanyProfile();

}, [user]);

  const handleCreateJob = async () => {
  try {
    console.log("POST TOKEN:", localStorage.getItem("token"));

    await axios.post(
      'http://127.0.0.1:8000/api/jobs',
      {
        ...newJob,
        company: companyName || user?.name,
        salary: {
          min: parseInt(newJob.salary?.min || 0),
          max: parseInt(newJob.salary?.max || 0),
          currency: 'USD'
        }
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    console.log("Job created successfully");

    // ✅ MOVE INSIDE TRY
    setNewJobDialog(false);

    setNewJob({
      title: '',
      company: '',
      location: '',
      description: '',
      requirements: '',
      salary: { min: '', max: '', currency: 'USD' },
      jobType: 'Full-time',
      category: 'IT',
      experience: 'Entry Level'
    });

    fetchEmployerJobs(); // refresh jobs

  } catch (error) {
    console.error("POST ERROR:", error);
  }
};
const handleCompanyProfileSave = async () => {
  try {

    const payload = {
      companyName,
      website,
      industry,
      companySize,
      foundedYear,
      linkedinPage,
      location: companyLocation,
      description
    };

    await axios.put(
      `http://127.0.0.1:8000/employer/company-profile/${user._id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    // refresh profile data
    const res = await axios.get(
      `http://127.0.0.1:8000/employer/company-profile/${user._id}`
    );

    const data = res.data;

    setCompanyName(data.companyName || "");
    setWebsite(data.website || "");
    setIndustry(data.industry || "");
    setCompanySize(data.companySize || "");
    setFoundedYear(data.foundedYear || "");
    setLinkedinPage(data.linkedinPage || "");
    setCompanyLocation(data.location || "");
    setDescription(data.description || "");

    setIsEditing(false);

    alert("Company profile updated successfully");

  } catch (error) {
    console.error("Error saving profile:", error);
  }
};
const updateApplicationStatus = async (jobId, applicationId, status) => {
  try {

    await axios.put(
      `http://127.0.0.1:8000/api/applications/${applicationId}`,
      { status },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );

    fetchApplications(); // refresh list

  } catch (error) {
    console.error("Error updating application:", error);
  }
};

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          Employer Dashboard
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setNewJobDialog(true)}
        >
          Post New Job
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Work sx={{ fontSize: 48, color: 'primary.main', mr: 2 }} />
                <Box>
                  <Typography variant="h4">{jobs.length}</Typography>
                  <Typography color="text.secondary">Active Jobs</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <People sx={{ fontSize: 48, color: 'secondary.main', mr: 2 }} />
                <Box>
                  <Typography variant="h4">{applications.length}</Typography>
                  <Typography color="text.secondary">Total Applications</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Business sx={{ fontSize: 48, color: 'success.main', mr: 2 }} />
                <Box>
                  <Typography variant="h4">
  {companyName || 'Your Company'}
</Typography>
                  <Typography color="text.secondary">Company</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 4 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
  <Tab label="My Jobs" />
  <Tab label="Applications" />
  <Tab label="Company Profile" />
</Tabs>
      </Box>

      {/* Jobs Tab */}
      {tabValue === 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h5" gutterBottom>My Job Postings</Typography>
          <Grid container spacing={3}>
            {(jobs || []).map((job) => (
              <Grid item xs={12} key={job._id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <Box>
                        <Typography variant="h6">{job.title}</Typography>
                        <Typography color="text.secondary">
                          {job.location} • {job.jobType} • {job.applications?.length || 0} applications
                        </Typography>
                        <Chip
                          label={job.isActive ? 'Active' : 'Inactive'}
                          color={job.isActive ? 'success' : 'default'}
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </Box>
                      <Typography variant="h6" color="primary">
                        ${job.salary.min} - ${job.salary.max}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Applications Tab */}
      {tabValue === 1 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h5" gutterBottom>Job Applications</Typography>
          {applications.map((app, index) => (
            <Card key={index} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6">{app.jobTitle}</Typography>
                    <Typography color="text.secondary">
                      Applied: {new Date(app.appliedAt).toLocaleDateString()}
                    </Typography>
                    <Chip
                      label={app.status}
                      color={
                        app.status === 'accepted'
                          ? 'success'
                          : app.status === 'rejected'
                          ? 'error'
                          : 'default'
                      }
                      size="small"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                  <Box>
                    <Button
                      size="small"
                      onClick={() => updateApplicationStatus(app.jobId, app._id, 'accepted')}
                    >
                      Accept
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => updateApplicationStatus(app.jobId, app._id, 'rejected')}
                    >
                      Reject
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
      {/* Company Profile Tab */}
{/* Company Profile Tab */}
{tabValue === 2 && (
 <Box sx={{ mt: 3 }}>
  <Typography variant="h5" gutterBottom>
    Company Profile
  </Typography>

  {/* Cover Preview */}
  {coverImage && (
    <Box sx={{ mb: 3 }}>
      <img
        src={`http://127.0.0.1:8000/${coverImage}`}
        alt="Cover"
        style={{
          width: "100%",
          height: "200px",
          objectFit: "cover",
          borderRadius: "8px"
        }}
      />
    </Box>
  )}

  {/* Logo Preview */}
  {companyLogo && (
    <img
      src={`http://127.0.0.1:8000/${companyLogo}`}
      alt="Company Logo"
      style={{ width: 80, marginBottom: 20 }}
    />
  )}

    <Card>
      <CardContent>
        <Grid container spacing={3}>

          <Grid item xs={12} md={6}>
<TextField
  fullWidth
  label="Company Name"
  value={companyName}
  onChange={(e)=>setCompanyName(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
  fullWidth
  label="Website"
  value={website}
  onChange={(e)=>setWebsite(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12} md={6}>
           <TextField
  fullWidth
  label="Industry"
  value={industry}
  onChange={(e)=>setIndustry(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
  fullWidth
  label="Company Size"
  value={companySize}
  onChange={(e)=>setCompanySize(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
  fullWidth
  label="Founded Year"
  value={foundedYear}
  onChange={(e)=>setFoundedYear(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12} md={6}>
           <TextField
  fullWidth
  label="LinkedIn Page"
  value={linkedinPage}
  onChange={(e)=>setLinkedinPage(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12}>
            <TextField
  fullWidth
  label="Company Location"
  value={companyLocation}
  onChange={(e)=>setCompanyLocation(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12}>
            <TextField
  fullWidth
  multiline
  rows={4}
  label="Company Description"
  value={description}
  onChange={(e)=>setDescription(e.target.value)}
  disabled={!isEditing}
  InputProps={{
    readOnly: !isEditing
  }}
/>
          </Grid>

          <Grid item xs={12} md={6}>
           <Button
  variant="outlined"
  component="label"
  disabled={!isEditing}
>
  Upload Company Logo
  <input hidden type="file" accept="image/*" onChange={handleLogoUpload}/>
</Button>
          </Grid>

          <Grid item xs={12} md={6}>
           <Button
  variant="outlined"
  component="label"
  disabled={!isEditing}
>
  Upload Cover Image
  <input hidden type="file" accept="image/*" onChange={handleCoverUpload} />
</Button>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="subtitle1">
              Company Benefits
            </Typography>

            <Chip label="Remote Work" sx={{ mr: 1 }} />
            <Chip label="Health Insurance" sx={{ mr: 1 }} />
            <Chip label="Paid Leave" sx={{ mr: 1 }} />
            <Chip label="Flexible Hours" sx={{ mr: 1 }} />
          </Grid>

          <Grid item xs={12}>

{!isEditing ? (
  <Button
    variant="contained"
    onClick={() => setIsEditing(true)}
  >
    Edit Profile
  </Button>
) : (
  <Button
    variant="contained"
    onClick={() => {
      handleCompanyProfileSave();
    }}
  >
    Save Changes
  </Button>
  
)}


</Grid>

        </Grid>
      </CardContent>
    </Card>
  </Box>
)}
{coverImage && (
  <Box sx={{ mb: 3 }}>
    <img
      src={`http://127.0.0.1:8000/${coverImage}`}
      alt="Cover"
      style={{
        width: "100%",
        height: "200px",
        objectFit: "cover",
        borderRadius: "8px"
      }}
    />
  </Box>
)}
{companyLogo && (
  <img
    src={`http://127.0.0.1:8000/${companyLogo}`}
    alt="Company Logo"
    style={{ width: 80, marginTop: 10 }}
  />
)}


      {/* New Job Dialog */}
      <Dialog open={newJobDialog} onClose={() => setNewJobDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Post New Job</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Job Title"
                value={newJob.title}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Location"
                value={newJob.location}
                onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Job Type</InputLabel>
                <Select
                  value={newJob.jobType}
                  label="Job Type"
                  onChange={(e) => setNewJob({ ...newJob, jobType: e.target.value })}
                >
                  <MenuItem value="Full-time">Full-time</MenuItem>
                  <MenuItem value="Part-time">Part-time</MenuItem>
                  <MenuItem value="Contract">Contract</MenuItem>
                  <MenuItem value="Internship">Internship</MenuItem>
                  <MenuItem value="Remote">Remote</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={newJob.category}
                  label="Category"
                  onChange={(e) => setNewJob({ ...newJob, category: e.target.value })}
                >
                  <MenuItem value="IT">IT</MenuItem>
                  <MenuItem value="Healthcare">Healthcare</MenuItem>
                  <MenuItem value="Marketing">Marketing</MenuItem>
                  <MenuItem value="Finance">Finance</MenuItem>
                  <MenuItem value="Education">Education</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Experience</InputLabel>
                <Select
                  value={newJob.experience}
                  label="Experience"
                  onChange={(e) => setNewJob({ ...newJob, experience: e.target.value })}
                >
                  <MenuItem value="Entry Level">Entry Level</MenuItem>
                  <MenuItem value="Mid Level">Mid Level</MenuItem>
                  <MenuItem value="Senior Level">Senior Level</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Min Salary"
                type="number"
                value={newJob.salary.min}
                onChange={(e) =>
                  setNewJob({
                    ...newJob,
                    salary: { ...newJob.salary, min: e.target.value }
                  })
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Max Salary"
                type="number"
                value={newJob.salary.max}
                onChange={(e) =>
                  setNewJob({
                    ...newJob,
                    salary: { ...newJob.salary, max: e.target.value }
                  })
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Job Description"
                multiline
                rows={4}
                value={newJob.description}
                onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Requirements"
                multiline
                rows={4}
                value={newJob.requirements}
                onChange={(e) => setNewJob({ ...newJob, requirements: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewJobDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateJob} variant="contained">
            Post Job
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EmployerDashboard;
