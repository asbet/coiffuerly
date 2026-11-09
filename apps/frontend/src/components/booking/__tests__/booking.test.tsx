import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { StarRating } from "../star-rating";
import { ServiceBadges } from "../service-badges";
import { BookingSteps } from "../booking-steps";
import { CoiffeurCard } from "../coiffeur-card";
import { CoiffeurList } from "../coiffeur-list";
import type { Coiffeur } from "@repo/types";

const mockCoiffeur: Coiffeur = {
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
    { id: "s1", name: "Haircuts", durationMin: 45, priceCents: 4500 },
    { id: "s2", name: "Coloring", durationMin: 90, priceCents: 11000 },
    { id: "s3", name: "Styling", durationMin: 45, priceCents: 5500 },
  ],
};

describe("Phase C Components", () => {
  describe("StarRating", () => {
    test("rounds 4.9 to 5 stars and shows score and reviews", () => {
      render(<StarRating rating={4.9} reviewCount={127} />);
      expect(screen.getByText("4.9")).toBeInTheDocument();
      expect(screen.getByText("(127 reviews)")).toBeInTheDocument();
      expect(screen.getByLabelText("4.9 out of 5 stars")).toBeInTheDocument();
    });
  });

  describe("ServiceBadges", () => {
    test("displays first 2 services as badges and +1 for remaining", () => {
      render(<ServiceBadges services={mockCoiffeur.services} />);
      expect(screen.getByText("Haircuts")).toBeInTheDocument();
      expect(screen.getByText("Coloring")).toBeInTheDocument();
      expect(screen.getByText("+1")).toBeInTheDocument();
      expect(screen.queryByText("Styling")).not.toBeInTheDocument();
    });

    test("hides remaining badge when 2 or fewer services", () => {
      render(
        <ServiceBadges services={mockCoiffeur.services.slice(0, 2)} />,
      );
      expect(screen.getByText("Haircuts")).toBeInTheDocument();
      expect(screen.getByText("Coloring")).toBeInTheDocument();
      expect(screen.queryByText("+0")).not.toBeInTheDocument();
      expect(screen.queryByText(/\+/)).not.toBeInTheDocument();
    });
  });

  describe("BookingSteps", () => {
    test("renders Step 1 of 3 and all 3 step labels", () => {
      render(<BookingSteps currentStep={1} />);
      expect(screen.getByText("Book Appointment")).toBeInTheDocument();
      expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
      expect(screen.getByText("Select Coiffeur")).toBeInTheDocument();
      expect(screen.getByText("Select Services")).toBeInTheDocument();
      expect(screen.getByText("Choose Date & Time")).toBeInTheDocument();
    });
  });

  describe("CoiffeurCard", () => {
    test("renders card info and handles selection via click", () => {
      const onSelect = jest.fn();
      render(
        <CoiffeurCard
          coiffeur={mockCoiffeur}
          isSelected={false}
          onSelect={onSelect}
        />,
      );

      expect(screen.getByText("Sarah Johnson")).toBeInTheDocument();
      expect(screen.getByText("Elegant Cuts")).toBeInTheDocument();
      expect(screen.getByText("123 Beauty St, Downtown")).toBeInTheDocument();
      expect(screen.getByText("$$")).toBeInTheDocument();

      const card = screen.getByRole("button", { name: /Sarah Johnson/i });
      expect(card).toHaveAttribute("aria-pressed", "false");

      fireEvent.click(card);
      expect(onSelect).toHaveBeenCalledWith("coiffeur-1");
    });

    test("handles selection via keyboard Enter and Space", () => {
      const onSelect = jest.fn();
      render(
        <CoiffeurCard
          coiffeur={mockCoiffeur}
          isSelected={false}
          onSelect={onSelect}
        />,
      );

      const card = screen.getByRole("button", { name: /Sarah Johnson/i });

      fireEvent.keyDown(card, { key: "Enter" });
      expect(onSelect).toHaveBeenCalledWith("coiffeur-1");

      fireEvent.keyDown(card, { key: " " });
      expect(onSelect).toHaveBeenCalledTimes(2);
    });

    test("selected state has aria-pressed true", () => {
      render(
        <CoiffeurCard
          coiffeur={mockCoiffeur}
          isSelected={true}
          onSelect={jest.fn()}
        />,
      );

      const card = screen.getByRole("button", { name: /Sarah Johnson/i });
      expect(card).toHaveAttribute("aria-pressed", "true");
    });

    test("phone and email buttons are real links with stopPropagation", () => {
      const onSelect = jest.fn();
      render(
        <CoiffeurCard
          coiffeur={mockCoiffeur}
          isSelected={false}
          onSelect={onSelect}
        />,
      );

      const phoneLink = screen.getByRole("link", {
        name: "Call Sarah Johnson",
      });
      const emailLink = screen.getByRole("link", {
        name: "Email Sarah Johnson",
      });

      expect(phoneLink).toHaveAttribute("href", "tel:+1 555-0101");
      expect(emailLink).toHaveAttribute(
        "href",
        "mailto:contact@elegantcuts.test",
      );

      // Clicking phone link should not trigger card onSelect
      fireEvent.click(phoneLink);
      expect(onSelect).not.toHaveBeenCalled();

      // Clicking email link should not trigger card onSelect
      fireEvent.click(emailLink);
      expect(onSelect).not.toHaveBeenCalled();
    });
  });

  describe("CoiffeurList - Four States", () => {
    test("loading state displays skeletons", () => {
      render(
        <CoiffeurList
          coiffeurs={[]}
          selectedId={null}
          onSelect={jest.fn()}
          isLoading={true}
          error={null}
          onRetry={jest.fn()}
        />,
      );

      expect(screen.getByTestId("coiffeurs-loading")).toBeInTheDocument();
      expect(screen.getByLabelText("Loading coiffeurs")).toBeInTheDocument();
    });

    test("error state displays error message and triggers retry", () => {
      const onRetry = jest.fn();
      render(
        <CoiffeurList
          coiffeurs={[]}
          selectedId={null}
          onSelect={jest.fn()}
          isLoading={false}
          error="Network error occurred"
          onRetry={onRetry}
        />,
      );

      expect(screen.getByTestId("coiffeurs-error")).toBeInTheDocument();
      expect(screen.getByText("Network error occurred")).toBeInTheDocument();

      const retryBtn = screen.getByRole("button", { name: /retry/i });
      fireEvent.click(retryBtn);
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    test("empty state displays empty message", () => {
      render(
        <CoiffeurList
          coiffeurs={[]}
          selectedId={null}
          onSelect={jest.fn()}
          isLoading={false}
          error={null}
          onRetry={jest.fn()}
        />,
      );

      expect(screen.getByTestId("coiffeurs-empty")).toBeInTheDocument();
      expect(
        screen.getByText("No coiffeurs available yet"),
      ).toBeInTheDocument();
    });

    test("list state displays grid with cards", () => {
      render(
        <CoiffeurList
          coiffeurs={[mockCoiffeur]}
          selectedId={null}
          onSelect={jest.fn()}
          isLoading={false}
          error={null}
          onRetry={jest.fn()}
        />,
      );

      expect(screen.getByTestId("coiffeurs-grid")).toBeInTheDocument();
      expect(screen.getByText("Sarah Johnson")).toBeInTheDocument();
    });
  });
});

