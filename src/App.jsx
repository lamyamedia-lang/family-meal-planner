// ─────────────────────────────────────────────────────────────────────────────
// Family HomeHub — Material UI Edition
// npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback } from "react";
import {
  AppBar, Toolbar, Typography, Box, Container, Grid, Card, CardContent,
  CardHeader, CardActions, Button, IconButton, TextField, Chip, Divider,
  Paper, Tabs, Tab, Tooltip, List, ListItem, ListItemText,
  Accordion, AccordionSummary, AccordionDetails, Alert, Snackbar, Avatar,
  Stack,
} from "@mui/material";
import { createTheme, ThemeProvider, alpha } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

// MUI Icons
import HomeIcon from "@mui/icons-material/Home";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import BuildIcon from "@mui/icons-material/Build";
import AssessmentIcon from "@mui/icons-material/Assessment";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import PrintIcon from "@mui/icons-material/Print";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";

// ── Theme ──────────────────────────────────────────────────────────────────
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1565C0", light: "#5E92F3", dark: "#003c8f" },
    secondary: { main: "#E65100", light: "#FF833A", dark: "#ac1900" },
    success: { main: "#2E7D32" },
    warning: { main: "#F57F17" },
    error: { main: "#C62828" },
    background: { default: "#F0F4F8", paper: "#FFFFFF" },
  },
  typography: {
    fontFamily: "'Lato', 'Helvetica Neue', Arial, sans-serif",
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: { styleOverrides: { root: { boxShadow: "0 2px 12px rgba(0,0,0,0.08)" } } },
    MuiButton: { styleOverrides: { root: { textTransform: "none", fontWeight: 600 } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, minHeight: 56 } } },
  },
});

// ── Utilities ──────────────────────────────────────────────────────────────
const getWeekKey = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().slice(0, 10);
};
const getWeekDays = (weekKey) => {
  const start = new Date(weekKey + "T00:00:00");
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start); d.setDate(d.getDate() + i); return d;
  });
};
const DAY_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmt = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

// ── Storage ────────────────────────────────────────────────────────────────
const STORAGE_KEY = "familyHomeDataV2";
const defaultData = { groceries: [], meals: [], honeyDo: [] };
const loadData = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData; } catch { return defaultData; } };
const saveData = (d) => localStorage.setItem(STORAGE_KEY, JSON.stringify(d));

// ── Print helpers ──────────────────────────────────────────────────────────
const openPrint = (title, html) => {
  const w = window.open("", "_blank");
  w.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
  <style>
    *{box-sizing:border-box}body{font-family:'Lato',Arial,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;color:#1a1a2e}
    h1{color:#1565C0;border-bottom:3px solid #1565C0;padding-bottom:10px;margin-bottom:24px}
    h2{color:#E65100;margin:24px 0 12px;font-size:1.1rem;text-transform:uppercase;letter-spacing:1px}
    .card{border:1px solid #e0e0e0;border-radius:8px;padding:16px;margin-bottom:12px;page-break-inside:avoid}
    .name{font-weight:700;font-size:1rem;color:#1565C0;margin-bottom:6px}
    .items{margin:0;padding-left:20px;color:#333;line-height:1.7}
    .meta{font-size:.8rem;color:#999;margin-top:6px}
    .badge{display:inline-block;background:#E3F2FD;color:#1565C0;border-radius:20px;padding:2px 10px;font-size:.8rem;margin-left:8px}
    .due{color:#C62828;font-weight:600}
    .footer{margin-top:40px;font-size:.8rem;color:#999;text-align:center;border-top:1px solid #eee;padding-top:12px}
    @media print{.no-print{display:none!important}}
    button{background:#1565C0;color:#fff;border:none;border-radius:6px;padding:10px 20px;font-size:1rem;cursor:pointer;margin-bottom:20px}
  </style></head><body>
  <button class="no-print" onclick="window.print()">🖨 Print</button>
  <h1>${title}</h1>${html}
  <div class="footer">Printed on ${new Date().toLocaleString()} — Family HomeHub</div>
  </body></html>`);
  w.document.close();
};

// ══════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [data, setData] = useState(loadData);
  const [tab, setTab] = useState(0);
  const [currentWeek, setCurrentWeek] = useState(getWeekKey());
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  useEffect(() => { saveData(data); }, [data]);

  const update = useCallback((key, val) => setData(prev => ({ ...prev, [key]: val })), []);
  const toast = (msg, severity = "success") => setSnack({ open: true, msg, severity });

  const weekDays = getWeekDays(currentWeek);
  const shiftWeek = (n) => {
    const d = new Date(currentWeek + "T00:00:00");
    d.setDate(d.getDate() + n * 7);
    setCurrentWeek(getWeekKey(d));
  };

  const thisWeekGroceries = data.groceries.filter(g => g.weekKey === currentWeek);
  const thisWeekMeals = data.meals.filter(m => m.weekKey === currentWeek);
  const openHoneyDo = data.honeyDo.filter(h => !h.completed);

  // ── Print functions ──
  const printGroceries = () => {
    const rows = thisWeekGroceries.map(g =>
      `<div class="card"><div class="name">${g.name}<span class="badge">${g.items.split("\n").filter(Boolean).length} items</span></div>
      <ul class="items">${g.items.split("\n").filter(Boolean).map(i=>`<li>${i}</li>`).join("")}</ul>
      <div class="meta">Submitted ${new Date(g.submittedAt).toLocaleDateString()}</div></div>`
    ).join("") || "<p style='color:#999'>No grocery requests this week.</p>";
    openPrint(`Grocery List — Week of ${fmt(weekDays[0])}`, rows);
  };
  const printMeals = () => {
    const rows = thisWeekMeals.map(m =>
      `<div class="card"><div class="name">${m.name}</div><p style="margin:4px 0;color:#555">${m.request.replace(/\n/g,"<br>")}</p></div>`
    ).join("") || "<p style='color:#999'>No meal requests this week.</p>";
    openPrint(`Meal Requests — Week of ${fmt(weekDays[0])}`, rows);
  };
  const printHoneyDo = () => {
    const rows = openHoneyDo.map(h =>
      `<div class="card"><div class="name">${h.name}${h.dueDate ? `<span class="due"> — Due: ${h.dueDate}</span>`:""}</div>
      <p style="margin:4px 0;color:#555">${h.description||"No description"}</p></div>`
    ).join("") || "<p style='color:#999'>No open items.</p>";
    openPrint("Honey Do List", rows);
  };
  const printCombined = () => {
    const gRows = thisWeekGroceries.map(g =>
      `<div class="card"><div class="name">${g.name}<span class="badge">${g.items.split("\n").filter(Boolean).length} items</span></div>
      <ul class="items">${g.items.split("\n").filter(Boolean).map(i=>`<li>${i}</li>`).join("")}</ul></div>`
    ).join("") || "<p style='color:#999'>None this week.</p>";
    const mRows = thisWeekMeals.map(m =>
      `<div class="card"><div class="name">${m.name}</div><p style="margin:4px 0;color:#555">${m.request.replace(/\n/g,"<br>")}</p></div>`
    ).join("") || "<p style='color:#999'>None this week.</p>";
    openPrint(
      `Weekly Summary — ${fmt(weekDays[0])} to ${fmt(weekDays[6])}`,
      `<h2>Grocery Requests</h2>${gRows}<h2 style="margin-top:32px">Meal Requests</h2>${mRows}`
    );
  };

  const tabDefs = [
    { label: "Dashboard", icon: <HomeIcon fontSize="small" /> },
    { label: "Calendar", icon: <CalendarMonthIcon fontSize="small" /> },
    { label: "Groceries", icon: <ShoppingCartIcon fontSize="small" /> },
    { label: "Meals", icon: <RestaurantIcon fontSize="small" /> },
    { label: "Honey Do", icon: <BuildIcon fontSize="small" /> },
    { label: "Reports", icon: <AssessmentIcon fontSize="small" /> },
  ];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* ── AppBar ── */}
      <AppBar position="sticky" elevation={2} sx={{ background: "linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)" }}>
        <Toolbar sx={{ gap: 2, flexWrap: "wrap" }}>
          <HomeIcon sx={{ fontSize: 28 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ lineHeight: 1.2 }}>HomeHub</Typography>
            <Typography variant="caption" sx={{ opacity: 0.7, letterSpacing: 1.5 }}>FAMILY TRACKER</Typography>
          </Box>
          {/* Week Navigator */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <IconButton onClick={() => shiftWeek(-1)} sx={{ color: "white", bgcolor: alpha("#fff", 0.15), "&:hover": { bgcolor: alpha("#fff", 0.25) } }}>
              <ChevronLeftIcon />
            </IconButton>
            <Typography variant="body2" sx={{ minWidth: 170, textAlign: "center", fontWeight: 600 }}>
              {fmt(weekDays[0])} – {fmt(weekDays[6])}, {weekDays[0].getFullYear()}
            </Typography>
            <IconButton onClick={() => shiftWeek(1)} sx={{ color: "white", bgcolor: alpha("#fff", 0.15), "&:hover": { bgcolor: alpha("#fff", 0.25) } }}>
              <ChevronRightIcon />
            </IconButton>
          </Stack>
        </Toolbar>

        {/* Tab Bar */}
        <Tabs
          value={tab} onChange={(_, v) => setTab(v)}
          variant="scrollable" scrollButtons="auto"
          sx={{
            "& .MuiTab-root": { color: alpha("#fff", 0.6), minHeight: 48, fontSize: "0.82rem" },
            "& .Mui-selected": { color: "#fff !important" },
            "& .MuiTabs-indicator": { backgroundColor: "#FFD54F", height: 3 },
          }}
        >
          {tabDefs.map((t, i) => (
            <Tab key={i} label={t.label} icon={t.icon} iconPosition="start" />
          ))}
        </Tabs>
      </AppBar>

      {/* ── Main Content ── */}
      <Box sx={{ bgcolor: "background.default", minHeight: "calc(100vh - 120px)", py: 3 }}>
        <Container maxWidth="xl">
          {tab === 0 && <Dashboard data={data} weekDays={weekDays} currentWeek={currentWeek} update={update} toast={toast} />}
          {tab === 1 && <CalendarView data={data} weekDays={weekDays} currentWeek={currentWeek} />}
          {tab === 2 && <GroceriesTab data={data} currentWeek={currentWeek} update={update} toast={toast} />}
          {tab === 3 && <MealsTab data={data} currentWeek={currentWeek} update={update} toast={toast} />}
          {tab === 4 && <HoneyDoTab data={data} update={update} toast={toast} />}
          {tab === 5 && <ReportsTab
            printGroceries={printGroceries} printMeals={printMeals}
            printHoneyDo={printHoneyDo} printCombined={printCombined}
            weekDays={weekDays}
            thisWeekGroceries={thisWeekGroceries} thisWeekMeals={thisWeekMeals} openHoneyDo={openHoneyDo}
          />}
        </Container>
      </Box>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({...s, open: false}))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({...s, open: false}))} sx={{ width: "100%" }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
function Dashboard({ data, weekDays, currentWeek, update, toast }) {
  const groceries = data.groceries.filter(g => g.weekKey === currentWeek);
  const meals = data.meals.filter(m => m.weekKey === currentWeek);
  const openTasks = data.honeyDo.filter(h => !h.completed);
  const overdue = openTasks.filter(h => h.dueDate && new Date(h.dueDate) < new Date());

  const stats = [
    { label: "Grocery Requests", val: groceries.length, icon: <ShoppingCartIcon />, color: "#E3F2FD", iconColor: "#1565C0" },
    { label: "Meal Requests", val: meals.length, icon: <RestaurantIcon />, color: "#FFF3E0", iconColor: "#E65100" },
    { label: "Open Tasks", val: openTasks.length, icon: <BuildIcon />, color: "#E8F5E9", iconColor: "#2E7D32" },
    { label: "Overdue", val: overdue.length, icon: <WarningAmberIcon />, color: "#FFEBEE", iconColor: "#C62828" },
  ];

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3} color="primary.dark">This Week at a Glance</Typography>

      {/* Stats */}
      <Grid container spacing={2} mb={4}>
        {stats.map(s => (
          <Grid item xs={6} sm={3} key={s.label}>
            <Card sx={{ textAlign: "center", p: 1, bgcolor: s.color, border: "none" }}>
              <CardContent>
                <Avatar sx={{ bgcolor: s.iconColor, mx: "auto", mb: 1, width: 48, height: 48 }}>{s.icon}</Avatar>
                <Typography variant="h3" fontWeight={800} color={s.iconColor}>{s.val}</Typography>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>{s.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Groceries */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" mb={1.5} color="primary">🛒 Grocery Requests</Typography>
          {groceries.length === 0 ? <EmptyCard msg="No grocery requests this week" /> :
            groceries.map(g => <GroceryCard key={g.id} item={g} readOnly />)}
        </Grid>
        {/* Meals */}
        <Grid item xs={12} md={6}>
          <Typography variant="h6" mb={1.5} color="secondary">🍽 Meal Requests</Typography>
          {meals.length === 0 ? <EmptyCard msg="No meal requests this week" /> :
            meals.map(m => <MealCard key={m.id} item={m} readOnly />)}
        </Grid>
        {/* Honey Do */}
        <Grid item xs={12}>
          <Typography variant="h6" mb={1.5} sx={{ color: "#2E7D32" }}>🔨 Open Honey Do Items</Typography>
          {openTasks.length === 0
            ? <EmptyCard msg="All caught up! No open tasks." />
            : <Grid container spacing={2}>
                {openTasks.map(h => (
                  <Grid item xs={12} sm={6} md={4} key={h.id}>
                    <HoneyDoCard item={h}
                      onToggle={() => update("honeyDo", data.honeyDo.map(x => x.id === h.id ? {...x, completed: true} : x))} />
                  </Grid>
                ))}
              </Grid>
          }
        </Grid>
      </Grid>
    </Box>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// CALENDAR VIEW
// ══════════════════════════════════════════════════════════════════════════════
function CalendarView({ data, weekDays, currentWeek }) {
  const today = new Date(); today.setHours(0,0,0,0);
  const groceries = data.groceries.filter(g => g.weekKey === currentWeek);
  const meals = data.meals.filter(m => m.weekKey === currentWeek);
  const honeyByDate = {};
  data.honeyDo.filter(h => h.dueDate).forEach(h => {
    if (!honeyByDate[h.dueDate]) honeyByDate[h.dueDate] = [];
    honeyByDate[h.dueDate].push(h);
  });

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3} color="primary.dark">Weekly Calendar</Typography>
      <Grid container spacing={1.5}>
        {weekDays.map((day, i) => {
          const iso = day.toISOString().slice(0, 10);
          const isToday = day.getTime() === today.getTime();
          const dayHoney = honeyByDate[iso] || [];
          return (
            <Grid item xs={12} sm key={iso}>
              <Card sx={{
                height: "100%", minHeight: 180,
                border: isToday ? "2px solid" : "1px solid",
                borderColor: isToday ? "primary.main" : "divider",
              }}>
                <CardHeader
                  title={DAY_SHORT[i]}
                  subheader={day.getDate()}
                  sx={{
                    bgcolor: isToday ? "primary.main" : "grey.50",
                    color: isToday ? "white" : "inherit",
                    py: 1, px: 1.5,
                    "& .MuiCardHeader-title": { fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: isToday ? "white" : "text.secondary" },
                    "& .MuiCardHeader-subheader": { fontSize: "1.1rem", fontWeight: 700, color: isToday ? "white" : "text.primary" },
                  }}
                />
                <CardContent sx={{ p: 1, "&:last-child": { pb: 1 } }}>
                  {groceries.length > 0 && (
                    <Chip icon={<ShoppingCartIcon />} label={`${groceries.length} grocery`} size="small"
                      sx={{ mb: 0.5, width: "100%", justifyContent: "flex-start", bgcolor: "#E3F2FD", color: "#1565C0" }} />
                  )}
                  {meals.length > 0 && (
                    <Chip icon={<RestaurantIcon />} label={`${meals.length} meals`} size="small"
                      sx={{ mb: 0.5, width: "100%", justifyContent: "flex-start", bgcolor: "#FFF3E0", color: "#E65100" }} />
                  )}
                  {dayHoney.map(h => (
                    <Chip key={h.id} icon={<BuildIcon />} label={h.name} size="small"
                      sx={{ mb: 0.5, width: "100%", justifyContent: "flex-start",
                        bgcolor: h.completed ? "#F5F5F5" : new Date(h.dueDate) < today ? "#FFEBEE" : "#E8F5E9",
                        color: h.completed ? "#999" : new Date(h.dueDate) < today ? "#C62828" : "#2E7D32" }} />
                  ))}
                  {groceries.length === 0 && meals.length === 0 && dayHoney.length === 0 && (
                    <Typography variant="caption" color="text.disabled" sx={{ display: "block", textAlign: "center", mt: 2 }}>No items</Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
        * Grocery and meal requests are shown for all days in their week. Honey Do items appear on their specific due date.
      </Typography>
    </Box>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// GROCERIES TAB
// ══════════════════════════════════════════════════════════════════════════════
function GroceriesTab({ data, currentWeek, update, toast }) {
  const [name, setName] = useState("");
  const [items, setItems] = useState("");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editItems, setEditItems] = useState("");

  const weekItems = data.groceries.filter(g => g.weekKey === currentWeek);

  const submit = () => {
    if (!name.trim() || !items.trim()) return;
    const entry = { id: uid(), weekKey: currentWeek, name: name.trim(), items: items.trim(), submittedAt: new Date().toISOString() };
    update("groceries", [...data.groceries, entry]);
    setName(""); setItems("");
    toast("Grocery request added!");
  };

  const startEdit = (item) => {
    setEditId(item.id);
    setEditName(item.name);
    setEditItems(item.items);
  };

  const saveEdit = () => {
    if (!editName.trim() || !editItems.trim()) return;
    update("groceries", data.groceries.map(g =>
      g.id === editId ? { ...g, name: editName.trim(), items: editItems.trim(), updatedAt: new Date().toISOString() } : g
    ));
    setEditId(null);
    toast("Grocery request updated!");
  };

  const remove = (id) => {
    update("groceries", data.groceries.filter(g => g.id !== id));
    toast("Request removed", "info");
  };

  return (
    <Grid container spacing={3}>
      {/* Form */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader title="Add Grocery Request" avatar={<Avatar sx={{ bgcolor: "primary.main" }}><ShoppingCartIcon /></Avatar>} />
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Your Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Mom" fullWidth size="small" />
            <TextField label="Grocery Items" value={items} onChange={e => setItems(e.target.value)}
              placeholder={"Enter one item per line:\nMilk\nEggs\nBread"} multiline rows={6} fullWidth size="small" />
            <Button variant="contained" startIcon={<AddIcon />} onClick={submit} fullWidth disabled={!name.trim() || !items.trim()}>
              Add to List
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {/* List */}
      <Grid item xs={12} md={8}>
        <Typography variant="h6" mb={2} color="primary">This Week's Requests ({weekItems.length})</Typography>
        {weekItems.length === 0
          ? <EmptyCard msg="No grocery requests for this week" />
          : weekItems.map(g => (
            <Card key={g.id} sx={{ mb: 2, borderLeft: "4px solid", borderLeftColor: "primary.main" }}>
              {editId === g.id ? (
                /* ── Edit Mode ── */
                <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">Editing request…</Typography>
                  <TextField label="Name" value={editName} onChange={e => setEditName(e.target.value)} size="small" fullWidth />
                  <TextField label="Items (one per line)" value={editItems} onChange={e => setEditItems(e.target.value)} multiline rows={5} size="small" fullWidth />
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" startIcon={<SaveIcon />} onClick={saveEdit} size="small">Save Changes</Button>
                    <Button variant="outlined" startIcon={<CancelIcon />} onClick={() => setEditId(null)} size="small">Cancel</Button>
                  </Stack>
                </CardContent>
              ) : (
                /* ── View Mode ── */
                <CardContent sx={{ pb: "12px !important" }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography fontWeight={700}>{g.name}</Typography>
                      <Chip label={`${g.items.split("\n").filter(Boolean).length} items`} size="small" sx={{ mt: 0.5, bgcolor: "#E3F2FD", color: "primary.dark" }} />
                      {g.updatedAt && <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>Updated {new Date(g.updatedAt).toLocaleDateString()}</Typography>}
                    </Box>
                    <Stack direction="row">
                      <Tooltip title="Edit"><IconButton size="small" color="primary" onClick={() => startEdit(g)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => remove(g.id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    </Stack>
                  </Stack>
                  <Divider sx={{ my: 1 }} />
                  <List dense disablePadding>
                    {g.items.split("\n").filter(Boolean).map((line, i) => (
                      <ListItem key={i} disableGutters sx={{ py: 0.25 }}>
                        <ListItemText primary={`• ${line}`} primaryTypographyProps={{ variant: "body2" }} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              )}
            </Card>
          ))
        }
      </Grid>
    </Grid>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MEALS TAB
// ══════════════════════════════════════════════════════════════════════════════
function MealsTab({ data, currentWeek, update, toast }) {
  const [name, setName] = useState("");
  const [request, setRequest] = useState("");
  const weekItems = data.meals.filter(m => m.weekKey === currentWeek);

  const submit = () => {
    if (!name.trim() || !request.trim()) return;
    update("meals", [...data.meals, { id: uid(), weekKey: currentWeek, name: name.trim(), request: request.trim(), submittedAt: new Date().toISOString() }]);
    setName(""); setRequest("");
    toast("Meal request added!");
  };
  const remove = (id) => { update("meals", data.meals.filter(m => m.id !== id)); toast("Request removed", "info"); };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader title="Add Meal Request" avatar={<Avatar sx={{ bgcolor: "secondary.main" }}><RestaurantIcon /></Avatar>} />
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Your Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Dad" fullWidth size="small" />
            <TextField label="Meal Request" value={request} onChange={e => setRequest(e.target.value)}
              placeholder={"What would you like?\ne.g. Tacos on Tuesday\nPizza Friday night"} multiline rows={6} fullWidth size="small" />
            <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={submit} fullWidth disabled={!name.trim() || !request.trim()}>
              Add Request
            </Button>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={8}>
        <Typography variant="h6" mb={2} color="secondary">This Week's Requests ({weekItems.length})</Typography>
        {weekItems.length === 0 ? <EmptyCard msg="No meal requests for this week" /> :
          weekItems.map(m => <MealCard key={m.id} item={m} onDelete={() => remove(m.id)} />)}
      </Grid>
    </Grid>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HONEY DO TAB
// ══════════════════════════════════════════════════════════════════════════════
function HoneyDoTab({ data, update, toast }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [due, setDue] = useState("");

  const submit = () => {
    if (!name.trim()) return;
    update("honeyDo", [...data.honeyDo, { id: uid(), name: name.trim(), description: desc.trim(), dueDate: due, completed: false, createdAt: new Date().toISOString() }]);
    setName(""); setDesc(""); setDue("");
    toast("Task added to Honey Do list!");
  };
  const toggle = (id) => { update("honeyDo", data.honeyDo.map(h => h.id === id ? {...h, completed: !h.completed} : h)); };
  const remove = (id) => { update("honeyDo", data.honeyDo.filter(h => h.id !== id)); toast("Task removed", "info"); };

  const open = data.honeyDo.filter(h => !h.completed);
  const done = data.honeyDo.filter(h => h.completed);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader title="Add Task" avatar={<Avatar sx={{ bgcolor: "success.main" }}><BuildIcon /></Avatar>} />
          <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Task Name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Fix leaky faucet" fullWidth size="small" />
            <TextField label="Description" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Describe what needs to be done..." multiline rows={4} fullWidth size="small" />
            <TextField label="Due Date" type="date" value={due} onChange={e => setDue(e.target.value)} fullWidth size="small" InputLabelProps={{ shrink: true }} />
            <Button variant="contained" color="success" startIcon={<AddIcon />} onClick={submit} fullWidth disabled={!name.trim()}>
              Add Task
            </Button>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={8}>
        <Typography variant="h6" mb={2} color="success.dark">Open Tasks ({open.length})</Typography>
        {open.length === 0 ? <EmptyCard msg="Nothing on the list! All caught up 🎉" /> :
          <Grid container spacing={2}>
            {open.map(h => <Grid item xs={12} sm={6} key={h.id}><HoneyDoCard item={h} onToggle={() => toggle(h.id)} onDelete={() => remove(h.id)} /></Grid>)}
          </Grid>
        }
        {done.length > 0 && (
          <Box mt={3}>
            <Typography variant="h6" mb={2} color="text.secondary">✅ Completed ({done.length})</Typography>
            <Grid container spacing={2}>
              {done.map(h => <Grid item xs={12} sm={6} key={h.id}><HoneyDoCard item={h} onToggle={() => toggle(h.id)} onDelete={() => remove(h.id)} /></Grid>)}
            </Grid>
          </Box>
        )}
      </Grid>
    </Grid>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// REPORTS TAB
// ══════════════════════════════════════════════════════════════════════════════
function ReportsTab({ printGroceries, printMeals, printHoneyDo, printCombined, weekDays, thisWeekGroceries, thisWeekMeals, openHoneyDo }) {
  const reports = [
    {
      title: "Weekly Grocery List",
      desc: `${thisWeekGroceries.length} request${thisWeekGroceries.length !== 1 ? "s" : ""} this week`,
      icon: <ShoppingCartIcon sx={{ fontSize: 40 }} />,
      avatarBg: "#1565C0", cardBg: "#E3F2FD",
      action: printGroceries, label: "Print Grocery List", btnColor: "primary",
    },
    {
      title: "Weekly Meal Requests",
      desc: `${thisWeekMeals.length} request${thisWeekMeals.length !== 1 ? "s" : ""} this week`,
      icon: <RestaurantIcon sx={{ fontSize: 40 }} />,
      avatarBg: "#E65100", cardBg: "#FFF3E0",
      action: printMeals, label: "Print Meal Requests", btnColor: "secondary",
    },
    {
      title: "Honey Do List",
      desc: `${openHoneyDo.length} open item${openHoneyDo.length !== 1 ? "s" : ""}`,
      icon: <BuildIcon sx={{ fontSize: 40 }} />,
      avatarBg: "#2E7D32", cardBg: "#E8F5E9",
      action: printHoneyDo, label: "Print Honey Do List", btnColor: "success",
    },
    {
      title: "Combined Weekly Summary",
      desc: "Groceries + Meals in one report",
      icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
      avatarBg: "#6A1B9A", cardBg: "#F3E5F5",
      action: printCombined, label: "Print Combined Report", btnColor: undefined,
      featured: true, featuredColor: "#6A1B9A",
    },
  ];

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={1} color="primary.dark">Reports</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Generate and print reports for the week of <strong>{fmt(weekDays[0])} – {fmt(weekDays[6])}, {weekDays[0].getFullYear()}</strong>.
      </Typography>
      <Grid container spacing={3} mb={4}>
        {reports.map(r => (
          <Grid item xs={12} sm={6} md={3} key={r.title}>
            <Card sx={{
              height: "100%", textAlign: "center", bgcolor: r.cardBg,
              border: r.featured ? `2px solid ${r.featuredColor}` : "1px solid",
              borderColor: r.featured ? r.featuredColor : "divider",
              position: "relative", boxShadow: r.featured ? `0 4px 20px ${r.featuredColor}33` : undefined,
            }}>
              {r.featured && <Chip label="NEW" size="small" sx={{ position: "absolute", top: 12, right: 12, bgcolor: r.featuredColor, color: "white", fontWeight: 700 }} />}
              <CardContent sx={{ pt: 4 }}>
                <Avatar sx={{ bgcolor: r.avatarBg, mx: "auto", mb: 2, width: 64, height: 64 }}>{r.icon}</Avatar>
                <Typography variant="h6" fontWeight={700} gutterBottom>{r.title}</Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>{r.desc}</Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: "center", pb: 3 }}>
                <Button variant="contained" startIcon={<PrintIcon />} onClick={r.action}
                  sx={r.featured ? { bgcolor: r.featuredColor, "&:hover": { bgcolor: "#4A148C" } } : undefined}
                  color={r.btnColor}>
                  {r.label}
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Preview */}
      <Divider sx={{ mb: 3 }} />
      <Typography variant="h6" mb={2} color="text.secondary">This Week Preview</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="primary" gutterBottom>🛒 Grocery Requests</Typography>
            {thisWeekGroceries.length === 0 ? <Typography variant="body2" color="text.disabled">None this week</Typography> :
              thisWeekGroceries.map(g => (
                <Box key={g.id} sx={{ mb: 1 }}>
                  <Typography variant="body2" fontWeight={700}>{g.name} <Chip label={`${g.items.split("\n").filter(Boolean).length} items`} size="small" /></Typography>
                </Box>
              ))}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="secondary" gutterBottom>🍽 Meal Requests</Typography>
            {thisWeekMeals.length === 0 ? <Typography variant="body2" color="text.disabled">None this week</Typography> :
              thisWeekMeals.map(m => (
                <Box key={m.id} sx={{ mb: 1 }}>
                  <Typography variant="body2" fontWeight={700}>{m.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{m.request.split("\n")[0]}{m.request.split("\n").length > 1 ? "…" : ""}</Typography>
                </Box>
              ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SHARED CARD COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════
function GroceryCard({ item, readOnly, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const lines = item.items.split("\n").filter(Boolean);
  return (
    <Accordion expanded={expanded} onChange={() => setExpanded(!expanded)} sx={{ mb: 1, borderLeft: "4px solid", borderLeftColor: "primary.main", "&:before": { display: "none" } }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ width: "100%", mr: 1 }}>
          <Typography fontWeight={700}>{item.name}</Typography>
          <Chip label={`${lines.length} items`} size="small" sx={{ bgcolor: "#E3F2FD", color: "primary.dark" }} />
          {!readOnly && onDelete && (
            <Box sx={{ ml: "auto !important" }}>
              <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); onDelete(); }}><DeleteIcon fontSize="small" /></IconButton>
            </Box>
          )}
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        <List dense disablePadding>
          {lines.map((l, i) => <ListItem key={i} disableGutters><ListItemText primary={`• ${l}`} primaryTypographyProps={{ variant: "body2" }} /></ListItem>)}
        </List>
      </AccordionDetails>
    </Accordion>
  );
}

function MealCard({ item, readOnly, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Accordion expanded={expanded} onChange={() => setExpanded(!expanded)} sx={{ mb: 1, borderLeft: "4px solid", borderLeftColor: "secondary.main", "&:before": { display: "none" } }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ width: "100%", mr: 1 }}>
          <Typography fontWeight={700}>{item.name}</Typography>
          {!readOnly && onDelete && (
            <Box sx={{ ml: "auto !important" }}>
              <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); onDelete(); }}><DeleteIcon fontSize="small" /></IconButton>
            </Box>
          )}
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-line" }}>{item.request}</Typography>
      </AccordionDetails>
    </Accordion>
  );
}

function HoneyDoCard({ item, onToggle, onDelete }) {
  const isOverdue = item.dueDate && !item.completed && new Date(item.dueDate) < new Date();
  const borderColor = item.completed ? "grey.400" : isOverdue ? "error.main" : "success.main";
  return (
    <Card sx={{ borderLeft: "4px solid", borderLeftColor: borderColor, opacity: item.completed ? 0.65 : 1, height: "100%" }}>
      <CardContent sx={{ pb: "12px !important" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box sx={{ flex: 1, mr: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" mb={0.5}>
              <Typography fontWeight={700} sx={{ textDecoration: item.completed ? "line-through" : "none" }}>{item.name}</Typography>
              {isOverdue && <Chip label="Overdue" size="small" color="error" />}
              {item.completed && <Chip label="Done" size="small" color="success" />}
            </Stack>
            {item.dueDate && <Typography variant="caption" color={isOverdue ? "error" : "text.secondary"} display="block">Due: {item.dueDate}</Typography>}
            {item.description && <Typography variant="body2" color="text.secondary" mt={0.5} sx={{ fontSize: "0.82rem" }}>{item.description}</Typography>}
          </Box>
          <Stack spacing={0.5}>
            {onToggle && (
              <Tooltip title={item.completed ? "Mark Incomplete" : "Mark Complete"}>
                <IconButton size="small" color={item.completed ? "default" : "success"} onClick={onToggle}>
                  {item.completed ? <RadioButtonUncheckedIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
            )}
            {onDelete && (
              <Tooltip title="Delete">
                <IconButton size="small" color="error" onClick={onDelete}><DeleteIcon fontSize="small" /></IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

function EmptyCard({ msg }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, textAlign: "center", borderStyle: "dashed", bgcolor: "grey.50" }}>
      <Typography variant="body2" color="text.disabled">{msg}</Typography>
    </Paper>
  );
}
