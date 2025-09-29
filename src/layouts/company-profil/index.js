import { useState, useEffect } from "react";
import axios from "axios";
import {
  Card,
  Avatar,
  Button,
  Typography,
  Box,
  Grid,
  TextField,
  IconButton,
  Alert,
  Fade,
  Chip,
  Divider,
} from "@mui/material";

// Icônes
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import BusinessIcon from "@mui/icons-material/Business";
import EditIcon from "@mui/icons-material/Edit";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SaveIcon from "@mui/icons-material/Save";

// Composants MD
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import MDBox from "components/MDBox";
import { useTranslation } from "react-i18next";

const ProfileCompany = () => {
  const { t } = useTranslation();

  const [alertMessage, setAlertMessage] = useState(null);
  const [view, setView] = useState("info");

  const [company, setCompany] = useState({
    company_name: "",
    campany_email: "",
    code_tva: "",
    Campany_adress: "",
    num_campany: "",
    representant_legal: "",
    image_campany: null,
  });

  const fetchCompany = async () => {
    try {
      const response = await axios.get("http://localhost:8080/user/getProfileCompany", {
        withCredentials: true,
      } );
      setCompany(response.data);
    } catch (err) {
      console.error("Error fetching company profile:", err);
    }
  };

  useEffect(() => {
    fetchCompany();
  }, []);

  const changeHandler = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append("image_campany", file);

      const response = await axios.put("http://localhost:8080/user/updateCompany", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      } );

      if (response.status === 200) {
        setAlertMessage({ type: "success", text: t("avatarSuccess") });
        fetchCompany();
      }
    } catch (err) {
      console.error("Erreur lors de la mise à jour de l'image:", err);
      setAlertMessage({ type: "error", text: t("avatarError") });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) handleImageUpload(file);
  };

  const handleUpdateCompany = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.entries(company).forEach(([key, value]) => {
        if (key !== "image_campany" && value) formData.append(key, value);
      });

      const response = await axios.put("http://localhost:8080/user/updateCompany", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      } );

      if (response.status === 200) {
        setAlertMessage({ type: "success", text: t("updateSuccess") });
        fetchCompany();
        setView("info");
      }
    } catch (err) {
      console.error("Error updating company profile:", err);
      setAlertMessage({ type: "error", text: t("updateError") });
    }
  };

  const InfoField = ({ icon, value, label }) => (
    <Box
      sx={{
        display: "flex", alignItems: "center", p: 1.2, borderRadius: 2,
        backgroundColor: "rgba(255, 255, 255, 0.7)",
        border: "1px solid rgba(255, 255, 255, 0.2)", mb: 1,
      }}
    >
      <Box
        sx={{
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 34, height: 34, borderRadius: "50%",
          background: "linear-gradient(135deg, #49a3f1 0%, #4a90e2 100%)",
          mr: 1.5, color: "white", flexShrink: 0,
          "& svg": { fontSize: 18 },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem", display: "block" }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, color: "#2c3e50", fontSize: "0.85rem" }} noWrap>
          {value || "-"}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <DashboardLayout>
      <MDBox pt={1} mb={-2}>
        <Card sx={{ overflow: 'visible' }}>
          <MDBox
            mx={2}
            mt={-3}
            py={1.5}
            px={2}
            variant="gradient"
            bgColor="info"
            borderRadius="lg"
            coloredShadow="info"
          >
            <Typography variant="h6" sx={{ color: "#fff", textAlign: "center" }}>
              Gérez les informations de votre entreprise
            </Typography>
          </MDBox>

          <MDBox p={2}>
            <Fade in={!!alertMessage} timeout={300}>
              <Box>
                {alertMessage && (
                  <Alert
                    severity={alertMessage.type}
                    onClose={() => setAlertMessage(null)}
                    sx={{ mb: 2, borderRadius: 2, py: 0.5 }}
                    icon={alertMessage.type === "success" ? <CheckCircleIcon fontSize="inherit" /> : undefined}
                  >
                    <Typography variant="body2">{alertMessage.text}</Typography>
                  </Alert>
                )}
              </Box>
            </Fade>

            <Grid container spacing={2.5}>
              {/* Sidebar */}
              <Grid item xs={12} md={4}>
                <Card
                  elevation={0}
                  sx={{
                    p: 2, textAlign: "center", borderRadius: 3,
                    background: "linear-gradient(145deg, #f8fafc 0%, #e2e8f0 100%)",
                    border: "1px solid rgba(0,0,0,0.05)",
                  }}
                >
                  <Box position="relative" mb={1.5}>
                    <Avatar
                      src={company.image_campany ? `http://localhost:8080/uploads/${company.image_campany}` : null}
                      sx={{
                        width: 100, height: 100, m: "0 auto",
                        border: "3px solid white", boxShadow: "0 6px 18px rgba(0,0,0,0.12 )",
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: "absolute", bottom: 2, right: "calc(50% - 52px)",
                        background: "linear-gradient(135deg, #49a3f1 0%, #4a90e2 100%)",
                        color: "white", width: 32, height: 32,
                        "&:hover": { transform: "scale(1.05)" },
                      }}
                      onClick={() => document.getElementById("image-upload").click()}
                    >
                      <PhotoCamera fontSize="small" />
                    </IconButton>
                    <input
                      type="file" id="image-upload" accept="image/*"
                      style={{ display: "none" }} onChange={handleFileChange}
                    />
                  </Box>

                  <Typography variant="h6" sx={{ fontWeight: 700, color: "#2d3748" }} noWrap>
                    {company.company_name || t("companyName")}
                  </Typography>

                  {company.campany_email && (
                    <Chip label="Entreprise Vérifiée" size="small" color="success" sx={{ my: 1, fontWeight: 600 }} />
                  )}

                  <Divider sx={{ my: 1 }} />

                  <Box display="flex" flexDirection="column" gap={1}>
                    {/* ================================================================== */}
                    {/* MODIFICATION APPLIQUÉE ICI                                       */}
                    {/* ================================================================== */}
                    <Button
                      fullWidth size="medium"
                      variant={view === "info" ? "contained" : "outlined"}
                      startIcon={<BusinessIcon />}
                      onClick={() => setView("info")}
                      sx={{ 
                        borderRadius: 2, 
                        textTransform: "none", 
                        fontWeight: 600,
                        color: '#000 !important' // Force la couleur du texte en noir
                      }}
                    >
                      {t("companyInfo")}
                    </Button>

                    {/* ================================================================== */}
                    {/* MODIFICATION APPLIQUÉE ICI                                       */}
                    {/* ================================================================== */}
                    <Button
                      fullWidth size="medium"
                      variant={view === "update" ? "contained" : "outlined"}
                      startIcon={<EditIcon />}
                      onClick={() => setView("update")}
                      sx={{ 
                        borderRadius: 2, 
                        textTransform: "none", 
                        fontWeight: 600,
                        color: '#000 !important' // Force la couleur du texte en noir
                      }}
                    >
                      {t("updateCompany")}
                    </Button>
                  </Box>
                </Card>
              </Grid>

              {/* Contenu principal */}
              <Grid item xs={12} md={8}>
                <Fade in timeout={300}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      background: "linear-gradient(145deg, #f7fafc 0%, #edf2f7 100%)",
                      border: "1px solid rgba(0,0,0,0.05)",
                      p: { xs: 2, md: 2.5 },
                      height: '100%'
                    }}
                  >
                    {view === "info" && (
                      <>
                        <Typography variant="h6" sx={{ color: "#2d3748", fontWeight: 700, mb: 1.5, textAlign: "center" }}>
                          {t("companyDetails")}
                        </Typography>
                        <InfoField icon={<BusinessIcon />} value={company.company_name} label="Nom de l'entreprise" />
                        <InfoField icon={<EmailIcon />} value={company.campany_email} label="Email professionnel" />
                        <InfoField icon={<ConfirmationNumberIcon />} value={company.code_tva} label="Code TVA" />
                        <InfoField icon={<LocationOnIcon />} value={company.Campany_adress} label="Adresse" />
                        <InfoField icon={<PhoneIcon />} value={company.num_campany} label="Téléphone" />
                        <InfoField icon={<PersonIcon />} value={company.representant_legal} label="Représentant légal" />
                      </>
                    )}

                    {view === "update" && (
                      <>
                        <Typography variant="h6" mb={1.5} sx={{ color: "#2d3748", fontWeight: 700, textAlign: "center" }}>
                          {t("Details")}
                        </Typography>
                        <form onSubmit={handleUpdateCompany}>
                          <Grid container spacing={1.5}>
                            <Grid item xs={12} sm={6}><TextField name="company_name" label={t("companyName")} fullWidth value={company.company_name || ""} onChange={changeHandler} required size="small" sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,.86)" } }} /></Grid>
                            <Grid item xs={12} sm={6}><TextField name="campany_email" label={t("companyEmail")} type="email" fullWidth value={company.campany_email || ""} onChange={changeHandler} required size="small" sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,.86)" } }} /></Grid>
                            <Grid item xs={12} sm={6}><TextField name="code_tva" label={t("vatCode")} fullWidth value={company.code_tva || ""} onChange={changeHandler} required size="small" sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,.86)" } }} /></Grid>
                            <Grid item xs={12} sm={6}><TextField name="num_campany" label={t("phone")} type="tel" fullWidth value={company.num_campany || ""} onChange={changeHandler} required size="small" sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,.86)" } }} /></Grid>
                            <Grid item xs={12}><TextField name="Campany_adress" label={t("address")} fullWidth multiline rows={2} value={company.Campany_adress || ""} onChange={changeHandler} required size="small" sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,.86)" } }} /></Grid>
                            <Grid item xs={12}><TextField name="representant_legal" label={t("legalRep")} fullWidth value={company.representant_legal || ""} onChange={changeHandler} required size="small" sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2, backgroundColor: "rgba(255,255,255,.86)" } }} /></Grid>
                            <Grid item xs={12} textAlign="right">
                              <Button type="submit" variant="contained" size="medium" startIcon={<SaveIcon />} sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}>
                                {t("Save")}
                              </Button>
                            </Grid>
                          </Grid>
                        </form>
                      </>
                    )}
                  </Card>
                </Fade>
              </Grid>
            </Grid>
          </MDBox>
        </Card>
      </MDBox>
    </DashboardLayout>
  );
};

export default ProfileCompany;
