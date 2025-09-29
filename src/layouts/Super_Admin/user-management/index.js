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
  Avatar,
  InputAdornment,
  Dialog,
  DialogActions,
  DialogTitle,
  DialogContent,
  Tooltip,
  Box,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import DataTable from "examples/Tables/DataTable";

import DeleteIcon from "@mui/icons-material/Delete";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";

import { useTranslation } from "react-i18next";

const UserManagement = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    country: "",
    isActive: "",
  });
  const [sortBy, setSortBy] = useState("created_at");
  const [order, setOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ email_user: "", role: "manager" });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", message: "" });
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Assign dialog states
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [managers, setManagers] = useState([]);
  const [assignForm, setAssignForm] = useState({ managerId: "", driverId: "" });
  const [drivers, setDrivers] = useState([]);

  // Nombre d'utilisateurs par page fixé à 3
  const ITEMS_PER_PAGE = 3;

  // La recherche et la pagination déclenchent un nouvel appel API
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchUsers();
    }, 500); // Attend 500ms après la dernière frappe avant de lancer la recherche

    return () => {
      clearTimeout(handler);
    };
  }, [filters, sortBy, order, currentPage, searchTerm]); // searchTerm déclenche aussi l'effet

  useEffect(() => {
    if (alert.message) {
      const timer = setTimeout(() => setAlert({ type: "", message: "" }), 4000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const params = { 
        ...filters, 
        search: searchTerm, // Envoi du terme de recherche au backend
        sortBy, 
        order, 
        page: currentPage,
        limit: ITEMS_PER_PAGE
      };
      
      const response = await axios.get("http://localhost:8080/user/search", {
        headers: { Authorization: `Bearer ${token}` },
        params,
        withCredentials: true,
      } );

      const formattedRows = response.data.results.map((user) => ({
        _id: user._id,
        company_name: user.company_name,
        email: user.email_user,
        role: user.role,
        num: user.num_user || "-",
        country: user.country || "-",
        isActive: user.isActive === "Active",
        created_at: new Date(user.created_at).toLocaleDateString(),
        image:
          user.image && user.image !== "undefined"
            ? `http://localhost:8080/uploads/${user.image}`
            : null,
        firstName: user.FirstName,
        lastName: user.LastName,
        post: user.Post || "-",
        managerName: user.createdByName || "-",
      } ));

      setRows(formattedRows);
      setTotalPages(response.data.totalPages);
      setManagers(response.data.results.filter((u) => u.role === "manager"));
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (assignDialogOpen && assignForm.managerId) {
      fetchDrivers();
    }
  }, [assignDialogOpen, assignForm.managerId]);

  const fetchDrivers = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const response = await axios.get("http://localhost:8080/user/drivers", {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          managerId: assignForm.managerId,
        },
        withCredentials: true,
      } );

      setDrivers(response.data.drivers || []);
    } catch (error) {
      console.error("Erreur lors du chargement des chauffeurs :", error);
    }
  };

  const openAssignDialog = (managerId) => {
    setAssignForm({ managerId, driverId: "" });
    setAssignDialogOpen(true);
  };

  const handleToggle = async (id) => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      await axios.get(`http://localhost:8080/user/toggle-activation/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      } );
      fetchUsers();
    } catch (error) {
      console.error("Erreur lors du changement de statut :", error);
    }
  };

  const handleDelete = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      await axios.delete(`http://localhost:8080/user/user/${confirmDeleteId}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      } );
      setAlert({ type: "success", message: "User deleted successfully." });
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      setAlert({ type: "error", message: "Failed to delete user." });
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
    setAlert({ type: "", message: "" });

    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const response = await axios.post(
        `http://localhost:8080/user/create-user`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
       );

      setAlert({ type: "success", message: response.data.message });
      setFormData({ email_user: "", role: "manager" });
      fetchUsers();
      setTimeout(() => setShowForm(false), 300);
    } catch (error) {
      console.error(error);
      setAlert({
        type: "error",
        message: error.response?.data?.message || "An error occurred.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!assignForm.managerId || !assignForm.driverId) {
      setAlert({ type: "error", message: "Veuillez sélectionner un manager et un chauffeur." });
      return;
    }
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const response = await axios.put(
        `http://localhost:8080/user/assign-driver/${assignForm.managerId}`,
        { driverId: assignForm.driverId },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
       );

      setAlert({ type: "success", message: "Driver assigned successfully" });
      fetchUsers();
      setAssignDialogOpen(false);
      setAssignForm({ managerId: "", driverId: "" });
    } catch (error) {
      console.error("Assignment error:", error);
      setAlert({
        type: "error",
        message: error.response?.data?.message || "Erreur lors de l'affectation",
      });
    }
  };

  const columns = [
    {
      Header: "Image",
      accessor: "image",
      width: isMobile ? "60px" : "80px",
      Cell: ({ value }) => (
        <Avatar 
          src={value || null} 
          alt="user" 
          sx={{ 
            width: isMobile ? 28 : 36, 
            height: isMobile ? 28 : 36 
          }} 
        />
      ),
    },
    {
      Header: t("name"),
      accessor: "name",
      Cell: ({ row }) => {
        const user = row.original;
        const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
        return (
          <Typography 
            variant={isMobile ? "body2" : "body1"}
            sx={{ 
              fontSize: isMobile ? "0.8rem" : "0.9rem",
              fontWeight: 500 
            }}
          >
            {fullName}
          </Typography>
        );
      },
    },
    { 
      Header: t("email"), 
      accessor: "email",
      Cell: ({ value }) => (
        <Typography 
          variant={isMobile ? "body2" : "body1"}
          sx={{ 
            fontSize: isMobile ? "0.75rem" : "0.85rem",
            wordBreak: "break-all"
          }}
        >
          {value}
        </Typography>
      ),
    },
    { 
      Header: t("role"), 
      accessor: "role",
      Cell: ({ value }) => (
        <Typography 
          variant={isMobile ? "body2" : "body1"}
          sx={{ fontSize: isMobile ? "0.75rem" : "0.85rem" }}
        >
          {value}
        </Typography>
      ),
    },
    { 
      Header: t("phone"), 
      accessor: "num",
      Cell: ({ value }) => (
        <Typography 
          variant={isMobile ? "body2" : "body1"}
          sx={{ fontSize: isMobile ? "0.75rem" : "0.85rem" }}
        >
          {value}
        </Typography>
      ),
    },
    { 
      Header: t("country"), 
      accessor: "country",
      Cell: ({ value }) => (
        <Typography 
          variant={isMobile ? "body2" : "body1"}
          sx={{ fontSize: isMobile ? "0.75rem" : "0.85rem" }}
        >
          {value}
        </Typography>
      ),
    },
    { 
      Header: t("post"), 
      accessor: "post",
      Cell: ({ value }) => (
        <Typography 
          variant={isMobile ? "body2" : "body1"}
          sx={{ fontSize: isMobile ? "0.75rem" : "0.85rem" }}
        >
          {value}
        </Typography>
      ),
    },
    {
      Header: t("status"),
      accessor: "isActive",
      Cell: ({ value }) => (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: isMobile ? "2px 6px" : "4px 10px",
            borderRadius: "50px",
            backgroundColor: value ? "#d4f8e8" : "#ffd6d6",
            color: value ? "#219150" : "#c62828",
            fontWeight: "bold",
            fontSize: isMobile ? "0.7rem" : "0.85rem",
            border: `1.5px solid ${value ? "#7be495" : "#ffb3b3"}`,
            whiteSpace: "nowrap",
          }}
        >
          {value ? t("active") : t("inactive")}
        </span>
      ),
    },
    { 
      Header: t("createdAt"), 
      accessor: "created_at",
      Cell: ({ value }) => (
        <Typography 
          variant={isMobile ? "body2" : "body1"}
          sx={{ fontSize: isMobile ? "0.75rem" : "0.85rem" }}
        >
          {value}
        </Typography>
      ),
    },
    {
      Header: t("actions"),
      accessor: "actions",
      width: isMobile ? "120px" : "160px",
      Cell: ({ row }) => {
        const user = row.original;
        const isSuperAdmin = user.role === "super_admin";

        return (
          <Box sx={{ display: "flex", gap: isMobile ? 0.5 : 1 }}>
            <Tooltip title={isSuperAdmin ? t("tooltipDisabled") : ""}>
              <span>
                <IconButton
                  onClick={() => handleToggle(user._id)}
                  disabled={isSuperAdmin}
                  size={isMobile ? "small" : "medium"}
                  sx={{
                    color: user.isActive ? "#219150" : "#bdbdbd",
                    transition: "color 0.2s",
                  }}
                >
                  {user.isActive ? <ToggleOnIcon /> : <ToggleOffIcon />}
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title={isSuperAdmin ? t("tooltipDisabled") : ""}>
              <span>
                <IconButton
                  color="error"
                  onClick={() => setConfirmDeleteId(user._id)}
                  disabled={isSuperAdmin}
                  size={isMobile ? "small" : "medium"}
                >
                  <DeleteIcon />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title={t("viewUserInfo")}>
              <span>
                <IconButton
                  color="secondary"
                  onClick={() => {
                    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
                    if (fullName) {
                      navigate(`/SuperAdmin/InfosByUser/${encodeURIComponent(fullName)}`);
                    } else {
                      console.warn("Nom complet vide, navigation annulée");
                    }
                  }}
                  disabled={isSuperAdmin}
                  size={isMobile ? "small" : "medium"}
                >
                  <CalendarMonthIcon />
                </IconButton>
              </span>
            </Tooltip>

            {user.role === "manager" && (
              <Tooltip title={t("assignDriver")}>
                <span>
                  <IconButton
                    color="success"
                    onClick={() => openAssignDialog(user._id)}
                    size={isMobile ? "small" : "medium"}
                  >
                    <AssignmentIndIcon />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
        );
      },
    },
  ];

  return (
    <DashboardLayout>
      <MDBox pt={1} pb={1}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Card sx={{ height: "100%" }}>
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
                <MDTypography
                  variant="h6"
                  color="white"
                  sx={{ textAlign: "center" }}
                >
                  {t("usersTable")}
                </MDTypography>
              </MDBox>

              {alert.message && (
                <MDBox px={2} pt={2}>
                  <Alert severity={alert.type}>{alert.message}</Alert>
                </MDBox>
              )}

              <MDBox 
                pt={2} 
                px={2} 
                display="flex" 
                flexDirection={isMobile ? "column" : "row"}
                justifyContent="space-between" 
                alignItems={isMobile ? "stretch" : "center"} 
                mb={1}
                gap={isMobile ? 2 : 0}
              >
                <TextField
                  size="small"
                  variant="outlined"
                  placeholder={t("search")}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1); // Réinitialise à la page 1 à chaque nouvelle recherche
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ 
                    width: isMobile ? "100%" : isTablet ? "60%" : "50%",
                    mb: isMobile ? 1 : 0
                  }}
                />

                <Button
                  size={isMobile ? "medium" : "small"}
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon sx={{ color: "white" }} />}
                  onClick={() => setShowForm(true)}
                  fullWidth={isMobile}
                >
                  <MDTypography variant="button" color="white" fontWeight="medium">
                    {t("createUser")}
                  </MDTypography>
                </Button>
              </MDBox>

              <Box sx={{ 
                width: "100%", 
                overflowX: "auto", 
                '& .MuiTableCell-root': { 
                  py: isMobile ? 0.5 : 0.75, 
                  px: isMobile ? 0.75 : 1.25 
                } 
              }}>
                <DataTable
                  table={{ columns, rows: rows }}
                  isSorted={false}
                  entriesPerPage={false}
                  canSearch={false}
                  showTotalEntries={false}
                  pagination={{ variant: "standard", color: "primary" }} // Désactive la pagination interne
                  noEndBorder
                />
              </Box>

              {/* Votre pagination personnalisée (la seule qui reste) */}
              <MDBox 
                mt={1.5} 
                mb={1.5}
                display="flex" 
                justifyContent="center" 
                flexWrap="wrap" 
                gap={isMobile ? 0.5 : 0.75}
                px={2}
              >
                {Array.from({ length: totalPages }, (_, i) => (
                  <Button
                    key={i}
                    variant={currentPage === i + 1 ? "contained" : "outlined"}
                    color="primary"
                    onClick={() => setCurrentPage(i + 1)}
                    sx={{
                      minWidth: isMobile ? "28px" : "32px",
                      height: isMobile ? "28px" : "32px",
                      borderRadius: "50%",
                      p: 0,
                      color: "#000",
                    }}
                  >
                    {i + 1}
                  </Button>
                ))}
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      {/* Create user modal */}
      {showForm && (
        <>
          <div
            onClick={() => setShowForm(false)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0,0,0,0.3)",
              zIndex: 1000,
            }}
          />
          <Card
            sx={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 1100,
              padding: isMobile ? 2 : 4,
              width: isMobile ? "90vw" : "350px",
              maxWidth: "90vw",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <Typography variant={isMobile ? "h6" : "h5"} gutterBottom>
              {t("createUser")}
            </Typography>

            {alert.message && (
              <Alert severity={alert.type} sx={{ mb: 2 }}>
                {alert.message}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label={t("email")}
                name="email_user"
                value={formData.email_user}
                onChange={handleChange}
                margin="normal"
                required
                type="email"
                size={isMobile ? "small" : "medium"}
              />
              <TextField
                fullWidth
                select
                label={t("role")}
                name="role"
                value={formData.role}
                onChange={handleChange}
                margin="normal"
                required
                size={isMobile ? "small" : "medium"}
              >
                <MenuItem value="manager">{t("manager")}</MenuItem>
                <MenuItem value="driver">{t("driver")}</MenuItem>
              </TextField>

              <Box 
                display="flex" 
                flexDirection={isMobile ? "column" : "row"}
                justifyContent="flex-end" 
                gap={2} 
                mt={3}
              >
                <Button
                  variant="outlined"
                  onClick={() => setShowForm(false)}
                  sx={{ color: "#1976d2", borderColor: "#1976d2" }}
                  fullWidth={isMobile}
                >
                  {t("cancel")}
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  sx={{ color: "#fff" }}
                  fullWidth={isMobile}
                >
                  {loading ? t("loading") : t("create")}
                </Button>
              </Box>
            </form>
          </Card>
        </>
      )}

      {/* Confirm delete dialog */}
      {confirmDeleteId && (
        <>
          <div
            onClick={() => setConfirmDeleteId(null)}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0,0,0,0.3)",
              zIndex: 1000,
            }}
          />
          <Card
            sx={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 1100,
              padding: isMobile ? 2 : 4,
              width: isMobile ? "90vw" : "320px",
              maxWidth: "90vw",
            }}
          >
            <Typography variant={isMobile ? "h6" : "h5"} gutterBottom>
              {t("confirmDelete")}
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {t("confirmDeleteText")}
            </Typography>

            <Box 
              display="flex" 
              flexDirection={isMobile ? "column" : "row"}
              justifyContent="flex-end" 
              gap={2} 
              mt={3}
            >
              <Button
                variant="outlined"
                sx={{ color: "#1976d2", borderColor: "#1976d2" }}
                onClick={() => setConfirmDeleteId(null)}
                fullWidth={isMobile}
              >
                {t("cancel")}
              </Button>
              <Button 
                type="submit" 
                variant="contained" 
                color="error"
                onClick={handleDelete}
                fullWidth={isMobile}
              >
                {t("delete")}
              </Button>
            </Box>
          </Card>
        </>
      )}

      {/* Assign Driver to Manager Dialog */}
      <Dialog
        open={assignDialogOpen}
        onClose={() => setAssignDialogOpen(false)}
        fullWidth
        maxWidth="sm"
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            margin: isMobile ? 0 : 2,
            width: isMobile ? "100%" : "auto",
          }
        }}
      >
        <DialogTitle sx={{ fontSize: isMobile ? "1.1rem" : "1.25rem" }}>
          {t("assignDialogTitle")}
        </DialogTitle>
        <DialogContent sx={{ px: isMobile ? 2 : 3 }}>
          <TextField
            fullWidth
            select
            label={t("manager")}
            value={assignForm.managerId}
            disabled
            sx={{ mb: 2, mt: 1 }}
            size={isMobile ? "small" : "medium"}
          >
            {managers
              .filter((m) => m._id === assignForm.managerId)
              .map((m) => (
                <MenuItem key={m._id} value={m._id}>
                  {m.FirstName} {m.LastName}
                </MenuItem>
              ))}
          </TextField>

          <TextField
            fullWidth
            select
            label={t("selectDriver")}
            value={assignForm.driverId}
            onChange={(e) =>
              setAssignForm({ ...assignForm, driverId: e.target.value })
            }
            size={isMobile ? "small" : "medium"}
          >
            <MenuItem value="">{t("selectPlaceholder")}</MenuItem>
            {drivers.map((d) => (
              <MenuItem key={d._id} value={d._id}>
                {d.FirstName} {d.LastName}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>

        <DialogActions sx={{ 
          px: isMobile ? 2 : 3, 
          pb: isMobile ? 2 : 1,
          flexDirection: isMobile ? "column" : "row",
          gap: isMobile ? 1 : 0
        }}>
          <Button 
            onClick={() => setAssignDialogOpen(false)}
            fullWidth={isMobile}
          >
            {t("cancel")}
          </Button>
          <Button 
            variant="contained" 
            onClick={handleAssign} 
            color="primary"
            fullWidth={isMobile}
          >
            {t("assign")}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
};

export default UserManagement;
