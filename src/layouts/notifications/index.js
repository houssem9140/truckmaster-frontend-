import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Avatar,
  Button,
  Divider,
  Stack,
  useMediaQuery,
  useTheme,
  Grid,
} from "@mui/material";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import NotificationsIcon from "@mui/icons-material/Notifications";

const NotificationItem = ({ name, message }) => (
  <Box px={2} py={2} display="flex" alignItems="center">
    <Avatar sx={{ bgcolor: "primary.main", width: 48, height: 48, mr: 2 }}>
      {name[0].toUpperCase()}
    </Avatar>
    <Box flexGrow={1}>
      <Typography fontWeight="bold">{name}</Typography>
      <Typography variant="body2">{message}</Typography>
    </Box>
    <Stack direction="row" spacing={1}>
      <Button variant="contained" size="small" sx={{ backgroundColor: "#4caf50", color: "#fff" }}>
        ACCEPTER
      </Button>
      <Button variant="contained" size="small" sx={{ backgroundColor: "#f44336", color: "#fff" }}>
        REFUSER
      </Button>
    </Stack>
  </Box>
);

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    fetch("http://localhost:5000/api/notifications")
      .then((res) => res.json())
      .then((data) => setNotifications(data))
      .catch((err) => {
        console.error("Erreur lors du chargement des notifications", err);
        setNotifications([]); // fallback
      });
  }, []);

  if (notifications.length === 0) return null;

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <Box mt={6} mb={3}>
        <Grid container spacing={3} justifyContent="center">
          <Grid item xs={12} md={8} lg={6}>
            <Card sx={{ borderRadius: 3, boxShadow: 3, p: 2 }}>
              <Box display="flex" alignItems="center" mb={2}>
                <NotificationsIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  Notifications
                </Typography>
              </Box>
              <Divider />
              {notifications.map((notif, index) => (
                <Box key={notif.id}>
                  <NotificationItem name={notif.name} message={notif.message} />
                  {index < notifications.length - 1 && <Divider />}
                </Box>
              ))}
            </Card>
          </Grid>
        </Grid>
      </Box>
      <Footer />
    </DashboardLayout>
  );
}

export default Notifications;
