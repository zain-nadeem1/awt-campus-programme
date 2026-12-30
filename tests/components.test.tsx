import { render, screen, fireEvent } from "@testing-library/react";
import { ReservationForm } from "@/components/ReservationForm";
import { EventCard } from "@/components/EventCard";
test("empty reservation form explains what the student must enter", () => {
  const onBook = jest.fn();
  render(<ReservationForm events={[]} busy={false} error="" onBook={onBook} />);
  fireEvent.click(screen.getByRole("button", { name: /Reserve seats/ }));
  expect(screen.getByRole("alert")).toHaveTextContent("Choose an event");
  expect(onBook).not.toHaveBeenCalled();
});
test("event card displays current seats and links to its detail page", () => {
  render(
    <EventCard
      event={{
        _id: "welcome",
        eventName: "Welcome to CUI",
        venue: "Auditorium",
        description: "Orientation",
        startsAt: "2026-12-31T10:00:00Z",
        availableSeats: 7,
        totalSeats: 12,
      }}
    />,
  );
  expect(screen.getByText("7 seats available")).toBeVisible();
  expect(screen.getByRole("link")).toHaveAttribute(
    "href",
    "/resources/welcome",
  );
});
