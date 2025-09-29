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
  Box,
  useTheme,
  useMediaQuery,
  InputAdornment,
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

// Liste des villes tunisiennes
const tunisianCities = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte",
  "Beja", "Jendouba", "Kef", "Siliana", "Sousse", "Monastir", "Mahdia",
  "Kairouan", "Kasserine", "Sidi Bouzid", "Sfax", "Gafsa", "Tozeur", "Kebili",
  "Gabes", "Medenine", "Tataouine"
];

const TripManagerManagement = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // --- États ---
  const [allTrips, setAllTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", message: "" });
  const [searchTerm, setSearchTerm] = useState("");

  // MODIFICATION (Lignes ~65-66): Suppression des états `currentPage` et `totalPages`.
  // EXPLICATION: Ces états étaient pour la pagination manuelle. Comme nous utilisons maintenant
  // la pagination interne du DataTable (comme dans VehicleManager), ils ne sont plus nécessaires.

  // États pour les modales
  const [showForm, setShowForm] = useState(false);
  const [editingTripId, setEditingTripId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    truck: "", driver: "", startPoint: "", destination: "", departureDate: "", departureTime: "",
  });

  // États pour les menus déroulants
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [availableTrucks, setAvailableTrucks] = useState([]);

  const token = document.cookie.split("; ").find((row) => row.startsWith("token="))?.split("=")[1];

  // --- Effets ---
  useEffect(() => {
    fetchTrips();
    fetchOptions();
  }, []);

  useEffect(() => {
    if (alert.message) {
      const timer = setTimeout(() => setAlert({ type: "", message: "" }), 4000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // --- Fonctions ---
  const fetchTrips = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:8080/trip/manager", {
        headers: { Authorization: `Bearer ${token}` }, withCredentials: true,
      } );
      const formattedTrips = res.data.map((trip) => ({
        ...trip,
        departureDate: new Date(trip.departureDate).toISOString().split("T")[0],
      }));
      setAllTrips(formattedTrips);
    } catch (err) {
      console.error("Erreur chargement des trajets:", err);
      setAlert({ type: "error", message: t("errorLoadingTrips") });
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const [driversRes, trucksRes] = await Promise.all([
        axios.get("http://localhost:8080/trip/available-drivers", { headers: { Authorization: `Bearer ${token}` }, withCredentials: true } ),
        axios.get("http://localhost:8080/trip/available-trucks", { headers: { Authorization: `Bearer ${token}` }, withCredentials: true } ),
      ]);
      setAvailableDrivers(driversRes.data);
      setAvailableTrucks(trucksRes.data);
    } catch (err) {
      console.error("Erreur chargement options:", err);
    }
  };

  const resetForm = () => {
    setFormData({ truck: "", driver: "", startPoint: "", destination: "", departureDate: "", departureTime: "" });
    setEditingTripId(null);
    setShowForm(false);
  };

  const handleEdit = (trip) => {
    setFormData({
      truck: trip.truck?._id || "",
      driver: trip.driver?._id || "",
      startPoint: trip.startPoint,
      destination: trip.destination,
      departureDate: trip.departureDate,
      departureTime: trip.departureTime,
    });
    setEditingTripId(trip._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert({ type: "", message: "" });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const departure = new Date(formData.departureDate);

    if (departure <= today) {
      setAlert({ type: "error", message: t("departureDateError") });
      setLoading(false);
      return;
    }

    const endpoint = editingTripId ? `http://localhost:8080/trip/${editingTripId}` : "http://localhost:8080/trip/request";
    const method = editingTripId ? axios.put : axios.post;

    try {
      await method(endpoint, formData, { headers: { Authorization: `Bearer ${token}` }, withCredentials: true } );
      setAlert({ type: "success", message: editingTripId ? t("tripUpdated") : t("tripAdded") });
      resetForm();
      fetchTrips();
    } catch (err) {
      setAlert({ type: "error", message: err.response?.data?.message || "Erreur serveur." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:8080/trip/${confirmDeleteId}`, { headers: { Authorization: `Bearer ${token}` }, withCredentials: true } );
      setAlert({ type: "success", message: t("tripDeleted") });
      fetchTrips();
    } catch (err) {
      setAlert({ type: "error", message: t("tripDeleteFailed") });
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const getStatusChip = (status) => {
    const style = {
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      padding: "4px 10px", borderRadius: "50px", fontWeight: "bold",
      fontSize: "0.85rem", border: "1.5px solid",
    };
    switch (status) {
      case "validated": return <span style={{ ...style, backgroundColor: "#d4f8e8", color: "#219150", borderColor: "#7be495" }}>{t("validated")}</span>;
      case "refused": return <span style={{ ...style, backgroundColor: "#ffd6d6", color: "#c62828", borderColor: "#ffb3b3" }}>{t("refused")}</span>;
      default: return <span style={{ ...style, backgroundColor: "#fff4d6", color: "#b48c00", borderColor: "#ffe17d" }}>{t("pending")}</span>;
    }
  };

  // MODIFICATION (Ligne ~230): La logique de filtrage est maintenant dans une constante `filteredRows`.
  // EXPLICATION: On prépare la liste complète des lignes à afficher (après recherche) pour la passer
  // au DataTable, qui s'occupera lui-même de la pagination.
  const filteredRows = allTrips.filter((trip) =>
    [
      trip.startPoint,
      trip.destination,
      trip.departureDate,
      trip.truck?.registration,
      `${trip.driver?.FirstName || ''} ${trip.driver?.LastName || ''}`,
      trip.status,
    ].some((field) => field?.toString().toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const columns = [
    { Header: t("startPoint"), accessor: "startPoint" },
    { Header: t("destination"), accessor: "destination" },
    { Header: t("departureDate"), accessor: "departureDate" },
    { Header: t("departureTime"), accessor: "departureTime" },
    { Header: t("truck"), accessor: "truck.registration" },
    { Header: t("driver"), accessor: "driver", Cell: ({ value }) => value ? `${value.FirstName} ${value.LastName}` : "" },
    { Header: t("status"), accessor: "status", Cell: ({ value }) => getStatusChip(value) },
    {
      Header: t("actions"), accessor: "actions", width: isMobile ? "100px" : "120px",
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
      {/* MODIFICATION (Ligne ~271): Espacement `pt={3}` et `pb={3}` pour être identique à VehicleManager. */}
      <MDBox pt={3} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            {/* MODIFICATION (Ligne ~275): La Card n'a plus de `mt` négatif. Le header est maintenant à l'intérieur. */}
            <Card>
              {/* MODIFICATION (Ligne ~277): Ce bloc est maintenant le premier enfant de Card. */}
              {/* Il est stylisé pour centrer le titre, comme dans VehicleManager. */}
              <MDBox
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
                p={2}
                mb={1}
                sx={{ display: 'flex', justifyContent: 'center' }}
              >
                <MDTypography variant="h6" color="white" textalign="center">{t("tripManagement")}</MDTypography>
              </MDBox>

              {alert.message && (<MDBox px={2} pt={1}><Alert severity={alert.type} onClose={() => setAlert({ type: "", message: "" })}>{alert.message}</Alert></MDBox>)}

              {/* MODIFICATION (Ligne ~294): La largeur du TextField est mise à 60% pour correspondre à l'image. */}
              <MDBox pt={2} px={2} display="flex" flexDirection={isMobile ? "column" : "row"} justifyContent="space-between" alignItems="center" mb={1} gap={isMobile ? 2 : 0}>
                <TextField
                  size="small" variant="outlined" placeholder={t("search")} value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>), }}
                  sx={{ width: isMobile ? "100%" : "60%", mb: isMobile ? 1 : 0 }}
                />
                <Button
                  variant="contained" color="primary"
                  startIcon={<AddIcon />}
                  onClick={() => { resetForm(); setShowForm(true); }}
                  fullWidth={isMobile}
                >
                  {t("addTrip")}
                </Button>
              </MDBox>

              {/* MODIFICATION (Ligne ~311): Le DataTable est maintenant dans un MDBox avec padding. */}
              <MDBox p={2}>
                <DataTable
                  // MODIFICATION (Ligne ~314): On passe `filteredRows` au lieu de `rows`.
                  table={{ columns, rows: filteredRows }}
                  isSorted={false}
                  // MODIFICATION (Ligne ~317): LA LIGNE CLÉ. On force la pagination interne à 4 lignes par page.
                  entriesPerPage={{ defaultValue: 4, entries: [] }}
                  showTotalEntries={false}
                  noEndBorder
                  canSearch={false}
                />
              </MDBox>
              {/* MODIFICATION: Le bloc de pagination manuelle qui était ici a été entièrement supprimé. */}
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      {/* Le reste du code pour les modales reste identique, car il est déjà standardisé. */}
      {showForm && (
        <>
          <div onClick={resetForm} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 1000 }} />
          <Card sx={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 1100, padding: isMobile ? 2 : 4, width: isMobile ? "90vw" : "500px", maxWidth: "90vw", maxHeight: "90vh", overflowY: "auto" }}>
            <Typography variant={isMobile ? "h6" : "h5"} gutterBottom>{editingTripId ? t("editTrip") : t("newTrip")}</Typography>
            {alert.message && <Alert severity={alert.type} sx={{ mb: 2 }}>{alert.message}</Alert>}
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}><TextField select label={t("startPoint")} name="startPoint" fullWidth required value={formData.startPoint} onChange={(e) => setFormData({ ...formData, startPoint: e.target.value })} size={isMobile ? "small" : "medium"}>{tunisianCities.map((city) => (<MenuItem key={city} value={city}>{city}</MenuItem>))}</TextField></Grid>
                <Grid item xs={12} sm={6}><TextField select label={t("destination")} name="destination" fullWidth required value={formData.destination} onChange={(e) => setFormData({ ...formData, destination: e.target.value })} size={isMobile ? "small" : "medium"}>{tunisianCities.map((city) => (<MenuItem key={city} value={city}>{city}</MenuItem>))}</TextField></Grid>
                <Grid item xs={12} sm={6}><TextField label={t("departureDate")} type="date" name="departureDate" fullWidth required value={formData.departureDate} onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })} InputLabelProps={{ shrink: true }} size={isMobile ? "small" : "medium"} /></Grid>
                <Grid item xs={12} sm={6}><TextField label={t("departureTime")} type="time" name="departureTime" fullWidth required value={formData.departureTime} onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })} InputLabelProps={{ shrink: true }} size={isMobile ? "small" : "medium"} /></Grid>
                <Grid item xs={12} sm={6}><TextField select label={t("truck")} name="truck" fullWidth required value={formData.truck} onChange={(e) => setFormData({ ...formData, truck: e.target.value })} size={isMobile ? "small" : "medium"}>{availableTrucks.map((truck) => (<MenuItem key={truck._id} value={truck._id}>{truck.registration}</MenuItem>))}</TextField></Grid>
                <Grid item xs={12} sm={6}><TextField select label={t("driver")} name="driver" fullWidth required value={formData.driver} onChange={(e) => setFormData({ ...formData, driver: e.target.value })} size={isMobile ? "small" : "medium"}>{availableDrivers.map((driver) => (<MenuItem key={driver._id} value={driver._id}>{driver.FirstName} {driver.LastName}</MenuItem>))}</TextField></Grid>
              </Grid>
              <Box display="flex" flexDirection={isMobile ? "column" : "row"} justifyContent="flex-end" gap={2} mt={3}>
                <Button variant="outlined" onClick={resetForm} sx={{ color: "#1976d2", borderColor: "#1976d2" }} fullWidth={isMobile}>{t("cancel")}</Button>
                <Button type="submit" variant="contained" disabled={loading} sx={{ color: "#fff" }} fullWidth={isMobile}>{loading ? t("loading") : (editingTripId ? t("update") : t("create"))}</Button>
              </Box>
            </form>
          </Card>
        </>
      )}

      {confirmDeleteId && (
        <>
          <div onClick={() => setConfirmDeleteId(null)} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.3)", zIndex: 1000 }} />
          <Card sx={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 1100, padding: isMobile ? 2 : 4, width: isMobile ? "90vw" : "350px", maxWidth: "90vw" }}>
            <Typography variant={isMobile ? "h6" : "h5"} gutterBottom>{t("confirmDelete")}</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>{t("confirmDeleteTextTrip")}</Typography>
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

export default TripManagerManagement;
