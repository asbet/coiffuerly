import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ServiceSelectClient } from "../service-select-client";
import { DateTimeSelectClient } from "../datetime-select-client";
import * as coiffeurService from "@/services/coiffeur";
import * as appointmentService from "@/services/appointment";
import { type Coiffeur, type Appointment, AppointmentStatus } from "@repo/types";

const mockPush = jest.fn();
const mockBack = jest.fn();
let mockSearchParams = new URLSearchParams();
let mockParams = { locale: "en" };

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
  }),
  useSearchParams: () => mockSearchParams,
  useParams: () => mockParams,
}));

jest.mock("@/services/coiffeur", () => ({
  getCoiffeur: jest.fn(),
  getCoiffeurs: jest.fn(),
}));

jest.mock("@/services/appointment", () => ({
  createAppointment: jest.fn(),
  getAppointment: jest.fn(),
}));

const mockCoiffeurData: Coiffeur = {
  id: "coiffeur-1",
  displayName: "Sarah Johnson",
  salonName: "Elegant Cuts",
  avatarUrl: "https://example.com/avatar.jpg",
  address: "123 Beauty St, Downtown",
  phone: "+1 555-0101",
  contactEmail: "contact@elegantcuts.test",
  priceLevel: 2,
  ratingAvg: 4.9,
  reviewCount: 127,
  services: [
    { id: "s1", name: "Haircut & Blowdry", durationMin: 45, priceCents: 4500 },
    { id: "s2", name: "Balayage & Color", durationMin: 90, priceCents: 12000 },
    { id: "s3", name: "Scalp Treatment", durationMin: 30, priceCents: 3500 },
  ],
};

const mockAppointmentResult: Appointment = {
  id: "app-100",
  referenceCode: "COIF-84920",
  status: AppointmentStatus.CONFIRMED,
  startTime: new Date(Date.now() + 86400000).toISOString(),
  endTime: new Date(Date.now() + 86400000 + 135 * 60000).toISOString(),
  totalDurationMin: 135,
  totalPriceCents: 16500,
  createdAt: new Date().toISOString(),
  coiffeur: mockCoiffeurData,
  services: [
    { id: "as1", serviceId: "s1", name: "Haircut & Blowdry", durationMin: 45, priceCents: 4500 },
    { id: "as2", serviceId: "s2", name: "Balayage & Color", durationMin: 90, priceCents: 12000 },
  ],
};

describe("Complete Booking Journey - Steps 2 & 3", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams = new URLSearchParams();
    mockParams = { locale: "en" };
    (coiffeurService.getCoiffeur as jest.Mock).mockResolvedValue(mockCoiffeurData);
    (appointmentService.createAppointment as jest.Mock).mockResolvedValue(mockAppointmentResult);
  });

  describe("Step 2: ServiceSelectClient", () => {
    test("displays error message if no coiffeurId is in search params", async () => {
      render(<ServiceSelectClient />);

      expect(
        await screen.findByText(/No coiffeur selected/i),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Go Back/i })).toBeInTheDocument();
    });

    test("displays error message if coiffeur is not found", async () => {
      mockSearchParams = new URLSearchParams({ coiffeurId: "non-existent" });
      (coiffeurService.getCoiffeur as jest.Mock).mockResolvedValue(null);

      render(<ServiceSelectClient />);

      expect(
        await screen.findByText(/Coiffeur not found/i),
      ).toBeInTheDocument();
    });

    test("loads coiffeur details, displays services, and selects services", async () => {
      mockSearchParams = new URLSearchParams({ coiffeurId: "coiffeur-1" });

      render(<ServiceSelectClient />);

      // Verify header and coiffeur info
      expect(await screen.findByText("Sarah Johnson")).toBeInTheDocument();
      expect(screen.getByText("Elegant Cuts")).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "Select Services" }),
      ).toBeInTheDocument();

      // Verify all 3 services are listed
      expect(screen.getByText("Haircut & Blowdry")).toBeInTheDocument();
      expect(screen.getByText("Balayage & Color")).toBeInTheDocument();
      expect(screen.getByText("Scalp Treatment")).toBeInTheDocument();

      // Initially "Next" button should be disabled because 0 services selected
      const nextBtn = screen.getByRole("button", { name: /^Next/i });
      expect(nextBtn).toBeDisabled();

      // Click to select the first service ("Haircut & Blowdry" - 45 min, $45)
      const service1Btn = screen.getByRole("button", {
        name: /Haircut & Blowdry/i,
      });
      fireEvent.click(service1Btn);

      // Verify summary appears
      expect(screen.getByText("1 service selected")).toBeInTheDocument();
      expect(screen.getByText("45 min total")).toBeInTheDocument();
      expect(screen.getAllByText("$45").length).toBeGreaterThanOrEqual(1);
      expect(nextBtn).not.toBeDisabled();

      // Click to select the second service ("Balayage & Color" - 90 min, $120)
      const service2Btn = screen.getByRole("button", {
        name: /Balayage & Color/i,
      });
      fireEvent.click(service2Btn);

      // Total duration: 45 + 90 = 135 min (2h 15min), total price: 45 + 120 = $165
      expect(screen.getByText("2 services selected")).toBeInTheDocument();
      expect(screen.getByText("2h 15min total")).toBeInTheDocument();
      expect(screen.getByText("$165")).toBeInTheDocument();

      // Click "Next" to navigate to Step 3
      fireEvent.click(nextBtn);
      expect(mockPush).toHaveBeenCalledWith(
        expect.stringContaining("/en/book/datetime?coiffeurId=coiffeur-1&serviceIds="),
      );
    });

    test("pre-selects services if serviceIds are in query parameters", async () => {
      mockSearchParams = new URLSearchParams({
        coiffeurId: "coiffeur-1",
        serviceIds: "s1,s3",
      });

      render(<ServiceSelectClient />);

      expect(await screen.findByText("Sarah Johnson")).toBeInTheDocument();

      // 45min ($45) + 30min ($35) = 75 min (1h 15min), $80
      expect(screen.getByText("2 services selected")).toBeInTheDocument();
      expect(screen.getByText("1h 15min total")).toBeInTheDocument();
      expect(screen.getByText("$80")).toBeInTheDocument();

      const nextBtn = screen.getByRole("button", { name: /^Next/i });
      expect(nextBtn).not.toBeDisabled();
    });

    test("handles previous navigation back to coiffeur list", async () => {
      mockSearchParams = new URLSearchParams({ coiffeurId: "coiffeur-1" });

      render(<ServiceSelectClient />);

      expect(await screen.findByText("Sarah Johnson")).toBeInTheDocument();

      const prevBtn = screen.getByRole("button", { name: /^Previous/i });
      fireEvent.click(prevBtn);

      expect(mockPush).toHaveBeenCalledWith("/en/book?coiffeurId=coiffeur-1");
    });
  });

  describe("Step 3: DateTimeSelectClient", () => {
    test("displays error if coiffeurId or serviceIds are missing", async () => {
      mockSearchParams = new URLSearchParams({});

      render(<DateTimeSelectClient />);

      expect(
        await screen.findByText(/No coiffeur selected/i),
      ).toBeInTheDocument();
    });

    test("displays error if serviceIds are missing", async () => {
      mockSearchParams = new URLSearchParams({ coiffeurId: "coiffeur-1" });

      render(<DateTimeSelectClient />);

      expect(
        await screen.findByText(/No services selected/i),
      ).toBeInTheDocument();
    });

    test("renders Step 3, displays dates and time slots, calls createAppointment mutation and displays confirmed appointment", async () => {
      mockSearchParams = new URLSearchParams({
        coiffeurId: "coiffeur-1",
        serviceIds: "s1,s2",
      });

      render(<DateTimeSelectClient />);

      // Wait for data load and main heading
      expect(
        await screen.findByRole("heading", { name: "Choose Date & Time" }),
      ).toBeInTheDocument();
      expect(screen.getByText("Booking Summary")).toBeInTheDocument();

      // Check coiffeur info in sidebar
      expect(screen.getByText("123 Beauty St, Downtown")).toBeInTheDocument();

      // Check selected services in summary
      expect(screen.getByText("Haircut & Blowdry")).toBeInTheDocument();
      expect(screen.getByText("Balayage & Color")).toBeInTheDocument();
      expect(screen.getByText("2h 15min")).toBeInTheDocument();
      expect(screen.getByText("$165")).toBeInTheDocument();

      // Verify date selector radio group
      const dateRadios = screen.getAllByRole("radio", {
        name: /[A-Z][a-z]{2},\s[A-Z][a-z]{2}\s\d+/,
      });
      expect(dateRadios.length).toBeGreaterThanOrEqual(14);

      // Select a specific date (the second available date)
      fireEvent.click(dateRadios[1]);
      expect(dateRadios[1]).toHaveAttribute("aria-checked", "true");

      // Verify time slots are rendered
      const slot1030 = screen.getByRole("radio", { name: "10:30 slot" });
      expect(slot1030).toBeInTheDocument();
      expect(slot1030).toHaveAttribute("aria-checked", "false");

      // Click to select 10:30 slot
      fireEvent.click(slot1030);
      expect(slot1030).toHaveAttribute("aria-checked", "true");

      // Verify the summary reflects the chosen date and time
      expect(screen.getByText(/at 10:30/i)).toBeInTheDocument();

      // Find the Book Appointment button in the sidebar or bottom bar
      const bookBtn = screen.getByRole("button", {
        name: /Book Appointment/i,
      });
      expect(bookBtn).not.toBeDisabled();

      // Click to book appointment
      fireEvent.click(bookBtn);

      // Verify createAppointment mutation was called with proper args
      await waitFor(() => {
        expect(appointmentService.createAppointment).toHaveBeenCalledWith(
          expect.objectContaining({
            coiffeurId: "coiffeur-1",
            serviceIds: ["s1", "s2"],
            startTime: expect.any(String),
          }),
        );
      });

      // Confirmation screen must appear
      expect(
        await screen.findByTestId("booking-confirmed-card"),
      ).toBeInTheDocument();
      expect(screen.getByText("You're All Set!")).toBeInTheDocument();
      expect(screen.getByText("Confirmed Appointment")).toBeInTheDocument();
      expect(screen.getByText(/Booking Reference/i)).toBeInTheDocument();
      expect(screen.getByText("COIF-84920")).toBeInTheDocument();

      // Action buttons on confirmation screen
      const bookAnotherBtn = screen.getByRole("button", {
        name: /Book Another Appointment/i,
      });
      fireEvent.click(bookAnotherBtn);
      expect(mockPush).toHaveBeenCalledWith("/en/book");
    });

    test("displays error alert when createAppointment mutation fails", async () => {
      (appointmentService.createAppointment as jest.Mock).mockRejectedValueOnce(
        new Error("The selected time slot is already booked"),
      );

      mockSearchParams = new URLSearchParams({
        coiffeurId: "coiffeur-1",
        serviceIds: "s1,s2",
      });

      render(<DateTimeSelectClient />);

      expect(
        await screen.findByRole("heading", { name: "Choose Date & Time" }),
      ).toBeInTheDocument();

      const slot1030 = screen.getByRole("radio", { name: "10:30 slot" });
      fireEvent.click(slot1030);

      const bookBtn = screen.getByRole("button", {
        name: /Book Appointment/i,
      });
      fireEvent.click(bookBtn);

      // Error banner should appear
      expect(
        await screen.findByTestId("booking-error-alert"),
      ).toBeInTheDocument();
      expect(
        screen.getByText("The selected time slot is already booked"),
      ).toBeInTheDocument();
    });

    test("handles previous navigation back to Step 2", async () => {
      mockSearchParams = new URLSearchParams({
        coiffeurId: "coiffeur-1",
        serviceIds: "s1,s2",
      });

      render(<DateTimeSelectClient />);

      expect(
        await screen.findByRole("heading", { name: "Choose Date & Time" }),
      ).toBeInTheDocument();

      const prevBtn = screen.getByRole("button", { name: /^Previous/i });
      fireEvent.click(prevBtn);

      expect(mockPush).toHaveBeenCalledWith(
        "/en/book/services?coiffeurId=coiffeur-1&serviceIds=s1%2Cs2",
      );
    });
  });
});
