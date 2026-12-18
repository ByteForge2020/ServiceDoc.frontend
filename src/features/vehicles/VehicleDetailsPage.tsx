import { useState, type FormEvent } from "react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";
import { Link as RouterLink, useParams } from "react-router-dom";
import { extractErrorMessage } from "../../api/errorMessage";
import {
  useIsPlateValid,
  usePlateMaskAvailable,
} from "../../app/shop/usePlateMask";
import { useToasters } from "../../app/toasters/useToasters";
import { useUnsavedChangesGuard } from "../../app/unsavedChanges/useUnsavedChangesGuard";
import { FormSaveButton } from "../../components/form/FormPageHeader";
import { FormSection } from "../../components/form/FormSection";
import { useAppBarTitle } from "../../components/layout/useAppBarTitle";
import { tableBorder } from "../../theme";
import { isValidEmail } from "../../utils/email";
import { isCompletePhone } from "../../utils/phoneMask";
import { CustomerInformationCard } from "../workOrders/components/CustomerInformationCard";
import { VehicleInformationCard } from "../workOrders/components/VehicleInformationCard";
import {
  EMPTY_CUSTOMER,
  EMPTY_VEHICLE,
  buildCustomerPayload,
  buildVehiclePayload,
  customerToFormState,
  vehicleToFormState,
} from "../workOrders/workOrderForm";
import { VehicleRejectedServices } from "./components/VehicleRejectedServices";
import { VehicleSummaryCard } from "./components/VehicleSummaryCard";
import { VehicleTabPlaceholder } from "./components/VehicleTabPlaceholder";
import { VehicleWorkOrdersTab } from "./components/VehicleWorkOrdersTab";
import { useVehicleQuery } from "./queries";
import type { VehicleDetails } from "./types";
import { useUpdateVehicleMutation } from "./useUpdateVehicleMutation";
import { vehicleSubject } from "./vehicleTitle";

type VehicleTab = "activities" | "messages" | "workOrders" | "activityLog";

const TABS: VehicleTab[] = [
  "activities",
  "messages",
  "workOrders",
  "activityLog",
];

function formSnapshot(
  customer: typeof EMPTY_CUSTOMER,
  vehicle: typeof EMPTY_VEHICLE,
) {
  return JSON.stringify({ customer, vehicle });
}

export function VehicleDetailsPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const toasters = useToasters();
  const { data: details, isPending, isError } = useVehicleQuery(id);
  const mutation = useUpdateVehicleMutation(id ?? "");
  const plateMask = usePlateMaskAvailable();

  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [vehicle, setVehicle] = useState(EMPTY_VEHICLE);
  const isPlateValid = useIsPlateValid(vehicle);
  const [initializedId, setInitializedId] = useState<string | undefined>(
    undefined,
  );
  // What the form held when it was last filled from the server, to tell whether anything was changed since.
  const [savedState, setSavedState] = useState<string | undefined>(undefined);
  // Visits are the one tab with content so far, so the page opens on it rather than on an empty one.
  const [tab, setTab] = useState<VehicleTab>("workOrders");
  const initialized = !!details && initializedId === details.vehicle.id;

  function adopt(next: VehicleDetails) {
    const nextCustomer = customerToFormState(next.customer);
    const nextVehicle = vehicleToFormState(next.vehicle);

    setInitializedId(next.vehicle.id);
    setSavedState(formSnapshot(nextCustomer, nextVehicle));
    setCustomer(nextCustomer);
    setVehicle(nextVehicle);
  }

  // Adjusting state when the query result arrives, per React's "you might not need an Effect" guidance.
  if (details && !initialized) {
    adopt(details);
  }

  const isDirty = initialized && formSnapshot(customer, vehicle) !== savedState;
  // After a save the form is filled again from the answer, so there is nothing left to ask about: no `allowLeaving` needed.
  useUnsavedChangesGuard(isDirty);

  const subject = details ? vehicleSubject(details.vehicle) : "";
  const title = t("vehicleDetails.title");
  useAppBarTitle(subject ? `${title}: ${subject}` : title);

  const backToList = (
    <Button
      variant="text"
      component={RouterLink}
      to="/vehicles"
      startIcon={<ArrowBackIcon />}
    >
      {t("vehicleDetails.backToList")}
    </Button>
  );

  if (isError) {
    return (
      <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
        <Typography variant="body1">{t("vehicleDetails.notFound")}</Typography>
        {backToList}
      </Stack>
    );
  }

  if (isPending || !details || !initialized) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const customerPayload = buildCustomerPayload(customer);
  const vehiclePayload = buildVehiclePayload(vehicle, plateMask);
  const canSave =
    isCompletePhone(customer.phone) &&
    isValidEmail(customer.email) &&
    isPlateValid &&
    !!vehiclePayload &&
    !mutation.isPending;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!canSave || !vehiclePayload) {
      return;
    }

    mutation.mutate(
      { vehicle: vehiclePayload, customer: customerPayload },
      {
        onSuccess: (saved) => {
          toasters.success(t("vehicleDetails.saveSuccess"));
          adopt(saved);
        },
        onError: (error) => {
          toasters.error(
            extractErrorMessage(error, t("vehicleDetails.saveError")),
          );
        },
      },
    );
  }

  return (
    <Stack spacing={3}>
      <VehicleSummaryCard vehicle={details.vehicle} />

      <Box
        sx={{
          display: "grid",
          gap: 3,
          // Wide enough for the plate with its country picker and a 17-character VIN, each in half of the card.
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            lg: "minmax(440px, 480px) minmax(0, 1fr)",
          },
          alignItems: "start",
        }}
      >
        <Paper
          component="form"
          onSubmit={handleSubmit}
          noValidate
          variant="outlined"
          sx={{
            borderRadius: "12px",
            overflow: "hidden",
            border: tableBorder,
            "& > section + section": { borderTop: tableBorder },
          }}
        >
          <FormSection
            embedded
            icon={<DirectionsCarOutlinedIcon />}
            title={t("vehicleInformation.title")}
          >
            <VehicleInformationCard
              value={vehicle}
              onChange={setVehicle}
              customerId={null}
              compact
              hideSearch
            />
          </FormSection>

          <FormSection
            embedded
            icon={<PersonOutlinedIcon />}
            title={t("vehicleDetails.owner")}
          >
            <CustomerInformationCard
              value={customer}
              onChange={setCustomer}
              compact
              hideSearch
            />
          </FormSection>

          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              px: { xs: 2.5, md: 4 },
              py: 2,
              bgcolor: "background.default",
              borderTop: tableBorder,
            }}
          >
            <Typography
              variant="body2"
              aria-live="polite"
              sx={{ color: "text.secondary" }}
            >
              {isDirty ? t("vehicleDetails.unsaved") : ""}
            </Typography>

            <FormSaveButton
              loading={mutation.isPending}
              disabled={!canSave || !isDirty}
            >
              {t("vehicleDetails.save")}
            </FormSaveButton>
          </Stack>
        </Paper>

        <Stack spacing={3} sx={{ minWidth: 0 }}>
          <Tabs
            value={tab}
            onChange={(_event, value: VehicleTab) => setTab(value)}
            variant="scrollable"
            scrollButtons={false}
          >
            {TABS.map((value) => (
              <Tab
                key={value}
                value={value}
                label={t(`vehicleDetails.tabs.${value}`)}
              />
            ))}
          </Tabs>

          {tab === "workOrders" && (
            <Stack spacing={4}>
              <VehicleRejectedServices vehicleId={details.vehicle.id} />
              <VehicleWorkOrdersTab vehicleId={details.vehicle.id} />
            </Stack>
          )}
          {tab === "activities" && (
            <VehicleTabPlaceholder
              message={t("vehicleDetails.comingSoon.activities")}
            />
          )}
          {tab === "messages" && (
            <VehicleTabPlaceholder
              message={t("vehicleDetails.comingSoon.messages")}
            />
          )}
          {tab === "activityLog" && (
            <VehicleTabPlaceholder
              message={t("vehicleDetails.comingSoon.activityLog")}
            />
          )}
        </Stack>
      </Box>
    </Stack>
  );
}
