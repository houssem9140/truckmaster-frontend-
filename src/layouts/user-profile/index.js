import { useState, useEffect } from "react";
import axios from "axios";
import {
  Box,
  Card,
  Grid,
  TextField,
  MenuItem,
  Button,
  Typography,
  Avatar,
  Alert,
  IconButton,
  InputAdornment,
  Paper,
} from "@mui/material";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import InfoIcon from "@mui/icons-material/Info";
import EditIcon from "@mui/icons-material/Edit";
import SecurityIcon from "@mui/icons-material/Security";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import PublicIcon from "@mui/icons-material/Public";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import { useTranslation } from "react-i18next";

const TUNISIAN_CITIES = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte",
  "Béja", "Jendouba", "Kef", "Siliana", "Sousse", "Monastir", "Mahdia",
  "Kairouan", "Kasserine", "Sidi Bouzid", "Sfax", "Gabès", "Medenine",
  "Tataouine", "Gafsa", "Tozeur", "Kebili"
];

const UpdateProfile = () => {
  const [user, setUser] = useState({
    FirstName: "",
    LastName: "",
    email_user: "",
    role: "",
    num_user: "",
    country: "",
    image: null,
    Post: "",
    status: "",
  });
  const { t } = useTranslation();

  const [selectedFile, setSelectedFile] = useState(null);
  const [activeTab, setActiveTab] = useState("info");
  const [alertMessage, setAlertMessage] = useState(null);

  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const fetchUser = async () => {
    try {
      const response = await axios.get("http://localhost:8080/user/getProfile", {
        withCredentials: true,
      } );
      setUser(response.data);
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const changeHandler = (e) => {
    const { name, value } = e.target;
    if (name === "num_user") {
      const cleaned = value.replace(/\D/g, "").slice(0, 8);
      setUser({ ...user, [name]: cleaned });
    } else {
      setUser({ ...user, [name]: value });
    }
  };

  const passwordChangeHandler = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.entries(user).forEach(([key, value]) => {
        if (key !== "image" && value !== null && value !== undefined) {
          formData.append(key, value);
        }
      });

      if (selectedFile) {
        formData.append("image", selectedFile);
      }

      const response = await axios.put("http://localhost:8080/user/updateProfile", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      } );

      if (response.status === 200) {
        setAlertMessage({ type: "info", text: t("updateSuccess") });
        fetchUser();
        setActiveTab("info");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      setAlertMessage({ type: "error", text: t("updateError") });
    }
  };

  const handleAvatarUpdate = async (file) => {
    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await axios.put("http://localhost:8080/user/updateProfile", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      } );

      if (response.status === 200) {
        setAlertMessage({ type: "info", text: t("avatarSuccess") });
        fetchUser();
      }
    } catch (err) {
      console.error("Erreur mise à jour avatar:", err);
      setAlertMessage({ type: "error", text: t("avatarError") });
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put("http://localhost:8080/user/updatePassword", passwords, {
        withCredentials: true,
        headers: { "Content-Type": "application/json" },
      } );

      if (response.status === 200) {
        setAlertMessage({ type: "info", text: t("passwordSuccess") });
        setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
        setActiveTab("info");
      }
    } catch (err) {
      console.error("Error updating password:", err);
      setAlertMessage({ type: "error", text: t("passwordError") });
    }
  };

  const renderPostField = () =>
    user.role === "admin" ? (
      <Grid item xs={12}>
        <TextField
          name="Post"
          label={t("post")}
          fullWidth
          value={user.Post || ""}
          onChange={changeHandler}
          size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: '#f8fafc',
            }
          }}
        />
      </Grid>
    ) : null;

  const renderStatusField = () =>
    user.role === "driver" ? (
      <Grid item xs={12}>
        <TextField
          select
          name="status"
          label={t("status")}
          fullWidth
          value={user.status || ""}
          onChange={changeHandler}
          size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: '#f8fafc',
            }
          }}
        >
          <MenuItem value="available">{t("available")}</MenuItem>
          <MenuItem value="on_route">{t("onRoute")}</MenuItem>
          <MenuItem value="off_duty">{t("offDuty")}</MenuItem>
        </TextField>
      </Grid>
    ) : null;

  return (
    <DashboardLayout>
      {/* <DashboardNavbar /> */}
      
      <Box
        sx={{
          background: 'linear-gradient(90deg, #f1f5f9 0%, #e2e8f0 100%)',
          py: 1, // Padding vertical MINIMAL
          px: { xs: 2, md: 3 },
          mb: 8,
        }}
      >
        <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
          {/* Profile Card */}
          <Grid item xs={12} lg={4}>
            <Paper
              elevation={0}
              sx={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              <Box
                sx={{
                  background: 'linear-gradient(135deg, #3b82f6, #b6bfd8)',
                  p: { xs: 2, sm: 2.5 },
                  textAlign: 'center',
                  position: 'relative',
                }}
              >
                <Box position="relative" display="inline-block" mb={1.5}>
                  <Avatar
                    src={
                      selectedFile
                        ? URL.createObjectURL(selectedFile)
                        : user.image
                        ? `http://localhost:8080/uploads/${user.image}`
                        : null
                    }
                    sx={{
                      width: 100,
                      height: 100,
                      border: '4px solid rgba(255, 255, 255, 0.3 )',
                      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                    }}
                  />
                  <IconButton
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      background: 'rgba(255, 255, 255, 0.9)',
                      width: 32,
                      height: 32,
                      '&:hover': {
                        background: 'white',
                        transform: 'scale(1.1)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                    size="small"
                    onClick={() => document.getElementById("image-upload").click()}
                  >
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                  <input
                    type="file"
                    id="image-upload"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setSelectedFile(file);
                        handleAvatarUpdate(file);
                      }
                    }}
                  />
                </Box>

                <Typography variant="h6" sx={{ color: '#000', fontWeight: 700, mb: 0.5 }}>
                  {`${user.FirstName} ${user.LastName}`}
                </Typography>
                <Typography
                  sx={{
                    color: 'rgb(255, 255, 255)',
                    background: 'rgba(255, 255, 255, 0.1)',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    display: 'inline-block',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                  }}
                >
                  {user.role}
                </Typography>
              </Box>

              <Box p={{ xs: 1.5, sm: 2 }}>
                <Box display="flex" flexDirection="column" gap={1}>
                  <Button
                    fullWidth
                    variant={activeTab === "info" ? "contained" : "outlined"}
                    startIcon={<InfoIcon />}
                    onClick={() => setActiveTab("info")}
                    sx={{
                      borderRadius: '12px',
                      py: 1,
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      ...(activeTab === "info" ? {
                        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                        color: '#fff',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                        }
                      } : {
                        background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                        border: '1px solid #e2e8f0',
                        color: '#334155',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                          color: 'white',
                          borderColor: '#3b82f6',
                        }
                      })
                    }}
                  >
                    {t("personalInfo") || "Informations Personnelles"}
                  </Button>

                  <Button
                    fullWidth
                    variant={activeTab === "edit" ? "contained" : "outlined"}
                    startIcon={<EditIcon />}
                    onClick={() => setActiveTab("edit")}
                    sx={{
                      borderRadius: '12px',
                      py: 1,
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      ...(activeTab === "edit" ? {
                        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                        color: '#fff',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                        }
                      } : {
                        background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                        border: '1px solid #e2e8f0',
                        color: '#334155',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                          color: 'white',
                          borderColor: '#3b82f6',
                        }
                      })
                    }}
                  >
                    {t("updateProfile") || "Mettre à jour le profil"}
                  </Button>

                  <Button
                    fullWidth
                    variant={activeTab === "security" ? "contained" : "outlined"}
                    startIcon={<SecurityIcon />}
                    onClick={() => setActiveTab("security")}
                    sx={{
                      borderRadius: '12px',
                      py: 1,
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      ...(activeTab === "security" ? {
                        background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                        color: '#fff',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                        }
                      } : {
                        background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                        border: '1px solid #e2e8f0',
                        color: '#334155',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                          color: 'white',
                          borderColor: '#3b82f6',
                        }
                      })
                    }}
                  >
                    {t("security") || "Sécurité"}
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Details Card */}
          <Grid item xs={12} lg={8}>
            <Paper
              elevation={0}
              sx={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                p: { xs: 1.5, sm: 2.5 },
                boxShadow: '0 10px 30px rgba(59, 130, 246, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              {alertMessage && (
                <Alert
                  severity={alertMessage.type}
                  onClose={() => setAlertMessage(null)}
                  sx={{ mb: 2, borderRadius: '12px' }}
                >
                  {alertMessage.text}
                </Alert>
              )}

              <Box textAlign="center" mb={2}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#1e293b', mb: 0.5 }}>
                  {activeTab === "info" && (t("userDetails") || "Détails de l'utilisateur")}
                  {activeTab === "edit" && (t("updateProfile") || "Mettre à jour le profil")}
                  {activeTab === "security" && (t("changePassword") || "Changer le mot de passe")}
                </Typography>
                <Typography sx={{ color: '#64748b', fontSize: '13px' }}>
                  {activeTab === "info" && "Informations complètes du compte"}
                  {activeTab === "edit" && "Modifiez vos informations personnelles"}
                  {activeTab === "security" && "Gérez la sécurité de votre compte"}
                </Typography>
              </Box>

              {/* Info Tab */}
              {activeTab === "info" && (
                <Box>
                  {[
                    { icon: <PersonIcon />, label: t("username") || "Nom d'utilisateur", value: `${user.FirstName} ${user.LastName}`, color: '#3b82f6' },
                    { icon: <EmailIcon />, label: t("email") || "Adresse email", value: user.email_user, color: '#10b981' },
                    { icon: <PhoneIphoneIcon />, label: t("phoneNumber") || "Téléphone", value: `+216 ${user.num_user}`, color: '#f59e0b' },
                    { icon: <PublicIcon />, label: t("country") || "Localisation", value: user.country, color: '#ef4444' }
                  ].map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        p: 1.5,
                        mb: 1,
                        background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                        borderRadius: '14px',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mr: 2,
                          background: `linear-gradient(135deg, ${item.color}, ${item.color}dd)`,
                          color: 'white',
                          fontSize: '18px',
                        }}
                      >
                        {item.icon}
                      </Box>
                      <Box flex={1}>
                        <Typography
                          sx={{
                            fontSize: '11px',
                            color: '#64748b',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                          }}
                        >
                          {item.label}
                        </Typography>
                        <Typography sx={{ fontSize: '15px', color: '#1e293b', fontWeight: 600 }}>
                          {item.value}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}

              {/* Edit Tab */}
              {activeTab === "edit" && (
                <form onSubmit={handleUpdateProfile}>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        name="FirstName"
                        label={t("firstName") || "Prénom"}
                        fullWidth
                        value={user.FirstName}
                        onChange={changeHandler}
                        required
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        name="LastName"
                        label={t("lastName") || "Nom"}
                        fullWidth
                        value={user.LastName}
                        onChange={changeHandler}
                        required
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        name="email_user"
                        label={t("email") || "Email"}
                        type="email"
                        fullWidth
                        value={user.email_user}
                        onChange={changeHandler}
                        required
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        name="num_user"
                        label={t("phoneNumber") || "Numéro de téléphone"}
                        fullWidth
                        value={user.num_user}
                        onChange={changeHandler}
                        size="small"
                        InputProps={{
                          startAdornment: <InputAdornment position="start">+216</InputAdornment>,
                        }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        select
                        name="country"
                        label={t("country") || "Pays"}
                        fullWidth
                        value={user.country}
                        onChange={changeHandler}
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      >
                        {TUNISIAN_CITIES.map((city) => (
                          <MenuItem key={city} value={city}>
                            {city}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    {renderPostField()}
                    {renderStatusField()}

                    <Grid item xs={12} sx={{ textAlign: 'right', mt: 1 }}>
                      <Button
                        type="submit"
                        variant="contained"
                        sx={{
                          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                          color: '#fff',
                          borderRadius: '20px',
                          px: 3,
                          py: 1,
                          fontWeight: 600,
                          textTransform: 'none',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                          }
                        }}
                      >
                        {t("updateProfile") || "Mettre à jour"}
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              )}

              {/* Security Tab */}
              {activeTab === "security" && (
                <form onSubmit={handlePasswordUpdate}>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12}>
                      <TextField
                        label={t("currentPassword") || "Mot de passe actuel"}
                        type="password"
                        name="oldPassword"
                        value={passwords.oldPassword}
                        onChange={passwordChangeHandler}
                        fullWidth
                        required
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label={t("newPassword") || "Nouveau mot de passe"}
                        type="password"
                        name="newPassword"
                        value={passwords.newPassword}
                        onChange={passwordChangeHandler}
                        fullWidth
                        required
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label={t("confirmNewPassword") || "Confirmer"}
                        type="password"
                        name="confirmPassword"
                        value={passwords.confirmPassword}
                        onChange={passwordChangeHandler}
                        fullWidth
                        required
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#f8fafc' } }}
                      />
                    </Grid>
                    <Grid item xs={12} sx={{ textAlign: 'right', mt: 1 }}>
                       <Button
                        type="submit"
                        variant="contained"
                        sx={{
                          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                          color: '#fff',
                          borderRadius: '20px',
                          px: 3,
                          py: 1,
                          fontWeight: 600,
                          textTransform: 'none',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #2563eb, #1e40af)',
                          }
                        }}
                      >
                        {t("changePassword") || "Changer"}
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </DashboardLayout>
  );
};

export default UpdateProfile;
