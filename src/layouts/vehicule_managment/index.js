import { useEffect, useState } from "react";
import axios from "axios";
import {
  Grid,
  Card,
  IconButton,
  Button,
  TextField,
  MenuItem,
  Typography,
  Alert,
  InputAdornment,
  Box,
  useTheme,
  useMediaQuery,
  Tooltip,
} from "@mui/material";
import { useTranslation } from "react-i18next";

// Composants MD
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DataTable from "examples/Tables/DataTable";

// Icônes
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import BuildIcon from "@mui/icons-material/Build";

const VehicleManager = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // --- États ---
  const [allTrucks, setAllTrucks] = useState([]); // Stocke TOUS les camions de l'API
  const [rows, setRows] = useState([]); // Camions à afficher sur la page actuelle (après filtre et pagination)
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", message: "" });
  
  // États pour la recherche et la pagination (gérés côté frontend)
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const ITEMS_PER_PAGE = 4; // Nombre de véhicules par page

  // États pour les modales
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    brand: "", capacity: "", mileage: "", status: "in_service", registration: "",
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // --- Effets ---

  // 1. Charger tous les camions depuis l'API une seule fois au montage du composant
  useEffect(() => {
    fetchTrucks();
  }, []);

  // 2. Gérer la recherche et la pagination côté frontend à chaque changement
  useEffect(() => {
    // Filtrer la liste complète par le terme de recherche
    const filtered = allTrucks.filter((truck) =>
      Object.values(truck).some((val) =>
        val?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    );

    // Calculer le nombre total de pages en fonction de la liste filtrée
    setTotalPages(Math.ceil(filtered.length / ITEMS_PER_PAGE));

    // Découper les résultats pour n'afficher que ceux de la page actuelle
    const paginated = filtered.slice(
      (currentPage - 1) * ITEMS_PER_PAGE,
      currentPage * ITEMS_PER_PAGE
    );
    setRows(paginated);

    // Si on se trouve sur une page qui n'existe plus après un filtre, on revient à la première page
    if (currentPage > 1 && paginated.length === 0) {
      setCurrentPage(1);
    }

  }, [searchTerm, currentPage, allTrucks]); // Cet effet se redéclenche si la recherche, la page ou la liste de base change

  // Gérer la disparition automatique des alertes
  useEffect(() => {
    if (alert.message) {
      const timer = setTimeout(() => setAlert({ type: "", message: "" }), 4000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // --- Fonctions ---
  const fetchTrucks = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:8080/camion", { withCredentials: true } );
      setAllTrucks(response.data); // On stocke la liste complète
    } catch (error) {
      console.error("Error fetching trucks:", error);
      setAlert({ type: "error", message: t("errorLoading") });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (truck) => {
    setFormData({ ...truck, _id: truck._id });
    setShowForm(true);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:8080/camion/${confirmDeleteId}`, { withCredentials: true } );
      setAlert({ type: "success", message: t("truckDeleted") });
      fetchTrucks(); // On recharge toute la liste depuis l'API après une suppression
    } catch (error) {
      console.error("Error deleting truck:", error);
      setAlert({ type: "error", message: t("errorDeleting") });
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (formData._id) {
        await axios.put(`http://localhost:8080/camion/${formData._id}`, formData, { withCredentials: true } );
        setAlert({ type: "success", message: t("truckUpdated") });
      } else {
        await axios.post("http://localhost:8080/camion", formData, { withCredentials: true } );
        setAlert({ type: "success", message: t("truckAdded") });
      }
      resetForm();
      fetchTrucks(); // On recharge toute la liste après un ajout ou une modification
    } catch (error) {
      console.error("Error saving truck:", error);
      setAlert({ type: "error", message: t("errorSaving") });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ brand: "", capacity: "", mileage: "", status: "in_service", registration: "" });
    setShowForm(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "in_service": return { icon: <CheckCircleIcon />, color: "success", tooltip: t("inService") };
      case "out_of_service": return { icon: <WarningIcon />, color: "error", tooltip: t("outOfService") };
      case "under_maintenance": return { icon: <BuildIcon />, color: "warning", tooltip: t("underMaintenance") };
      default: return { icon: null, color: "default", tooltip: "" };
    }
  };

  const columns = [
    { Header: t("brand"), accessor: "brand" },
    { Header: t("capacity"), accessor: "capacity" },
    { Header: t("mileage"), accessor: "mileage" },
    { Header: t("registration"), accessor: "registration" },
    {
      Header: t("status"),
      accessor: "status",
      Cell: ({ value }) => {
        const { icon, color, tooltip } = getStatusIcon(value);
        return (
          <Tooltip title={tooltip}>
            <MDBox display="flex" alignItems="center" gap={1}>
              <IconButton size="small" color={color} sx={{ cursor: 'default' }}>{icon}</IconButton>
              <MDTypography variant="caption" color="text" fontWeight="medium" sx={{ display: { xs: 'none', md: 'block' } }}>{t(value)}</MDTypography>
            </MDBox>
          </Tooltip>
        );
      },
    },
    {
      Header: t("actions"),
      accessor: "actions",
      width: isMobile ? "100px" : "120px",
      Cell: ({ row }) => (
        <Box sx={{ display: "flex", gap: isMobile ? 0 : 0.5 }}>
          <Tooltip title={t("edit")}><IconButton color="info" onClick={() => handleEdit(row.original)} size={isMobile ? "small" : "medium"}><EditIcon /></IconButton></Tooltip>
          <Tooltip title={t("delete")}><IconButton color="error" onClick={() => setConfirmDeleteId(row.original._id)} size={isMobile ? "small" : "medium"}><DeleteIcon /></IconButton></Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <MDBox pt={1} pb={1}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Card sx={{ height: "100%" }}>
              <MDBox mx={2} mt={-3} py={1.5} px={2} variant="gradient" bgColor="info" borderRadius="lg" coloredShadow="info">
                <MDTypography variant="h6" color="white" sx={{ textAlign: "center" }}>{t("truckManagement")}</MDTypography>
              </MDBox>

              {alert.message && (<MDBox px={2} pt={2}><Alert severity={alert.type} onClose={() => setAlert({ type: "", message: "" })}>{alert.message}</Alert></MDBox>)}

              <MDBox pt={2} px={2} display="flex" flexDirection={isMobile ? "column" : "row"} justifyContent="space-between" alignItems={isMobile ? "stretch" : "center"} mb={1} gap={isMobile ? 2 : 0}>
                <TextField
                  size="small" variant="outlined" placeholder={t("search")} value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>), }}
                  sx={{ width: isMobile ? "100%" : "50%", mb: isMobile ? 1 : 0 }}
                />
                <Button
                  size={isMobile ? "medium" : "small"} variant="contained" color="primary"
                  startIcon={<AddIcon sx={{ color: "white" }} />}
                  onClick={() => { setFormData({ brand: "", capacity: "", mileage: "", status: "in_service", registration: "" }); setShowForm(true); }}
                  fullWidth={isMobile}
                >
                  <MDTypography variant="button" color="white" fontWeight="medium">{t("addTruck")}</MDTypography>
                </Button>
              </MDBox>

              <Box sx={{ width: "100%", overflowX: "auto", '& .MuiTableCell-root': { py: isMobile ? 0.5 : 0.75, px: isMobile ? 0.75 : 1.25 } }}>
                <DataTable table={{ columns, rows }} isSorted={false} entriesPerPage={false} canSearch={false} showTotalEntries={false} pagination={{ variant: "standard", color: "primary" }} noEndBorder />
              </Box>

              <MDBox mt={1.5} mb={1.5} display="flex" justifyContent="center" flexWrap="wrap" gap={isMobile ? 0.5 : 0.75} px={2}>
                {Array.from({ length: totalPages }, (_, i) => (
                  <Button
                    key={i} variant={currentPage === i + 1 ? "contained" : "outlined"} 
                    onClick={() => setCurrentPage(i + 1)}
                    sx={{ minWidth: isMobile ? "28px" : "32px", height: isMobile ? "28px" : "32px", borderRadius: "50%", p: 0,color: "#000", }}
                  >{i + 1}</Button>
                ))}
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      {showForm && (
        <>
          <div onClick={resetForm} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 1000 }} />
          <Card sx={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 1100, padding: isMobile ? 2 : 4, width: isMobile ? "90vw" : "450px", maxWidth: "90vw", maxHeight: "90vh", overflowY: "auto" }}>
            <Typography variant={isMobile ? "h6" : "h5"} gutterBottom>{formData._id ? t("editTruck") : t("addTruck")}</Typography>
            <form onSubmit={handleSubmit}>
              <TextField fullWidth label={t("brand")} name="brand" value={formData.brand} onChange={handleChange} margin="normal" required size={isMobile ? "small" : "medium"} />
              <TextField fullWidth label={t("capacity")} name="capacity" value={formData.capacity} onChange={handleChange} margin="normal" required size={isMobile ? "small" : "medium"} />
              <TextField fullWidth label={t("mileage")} name="mileage" value={formData.mileage} onChange={handleChange} margin="normal" required size={isMobile ? "small" : "medium"} />
              <TextField fullWidth label={t("registration")} name="registration" value={formData.registration} onChange={handleChange} margin="normal" required size={isMobile ? "small" : "medium"} />
              <TextField fullWidth select label={t("status")} name="status" value={formData.status} onChange={handleChange} margin="normal" required size={isMobile ? "small" : "medium"}>
                <MenuItem value="in_service">{t("inService")}</MenuItem>
                <MenuItem value="out_of_service">{t("outOfService")}</MenuItem>
                <MenuItem value="under_maintenance">{t("underMaintenance")}</MenuItem>
              </TextField>
              <Box display="flex" flexDirection={isMobile ? "column" : "row"} justifyContent="flex-end" gap={2} mt={3}>
                <Button variant="outlined" onClick={resetForm} sx={{ color: "#1976d2", borderColor: "#1976d2" }} fullWidth={isMobile}>{t("cancel")}</Button>
                <Button type="submit" variant="contained" disabled={loading} sx={{ color: "#fff" }} fullWidth={isMobile}>{loading ? t("loading") : (formData._id ? t("update") : t("create"))}</Button>
              </Box>
            </form>
          </Card>
        </>
      )}

      {confirmDeleteId && (
        <>
          <div onClick={() => setConfirmDeleteId(null)} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 1000 }} />
          <Card sx={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 1100, padding: isMobile ? 2 : 4, width: isMobile ? "90vw" : "320px", maxWidth: "90vw" }}>
            <Typography variant={isMobile ? "h6" : "h5"} gutterBottom>{t("confirmDelete")}</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>{t("confirmDeleteTextTruck")}</Typography>
            <Box display="flex" flexDirection={isMobile ? "column" : "row"} justifyContent="flex-end" gap={2} mt={3}>
              <Button variant="outlined" sx={{ color: "#1976d2", borderColor: "#1976d2" }} onClick={() => setConfirmDeleteId(null)} fullWidth={isMobile}>{t("cancel")}</Button>
              <Button type="submit" variant="contained" color="error" onClick={handleDelete} fullWidth={isMobile}>{t("delete")}</Button>
            </Box>
          </Card>
        </>
      )}
    </DashboardLayout>
  );
};

export default VehicleManager;
