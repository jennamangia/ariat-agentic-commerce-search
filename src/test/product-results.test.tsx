import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Business, Today, Reimagined, Proof } from "@/components/microsite/Sections";
import { ariat } from "@/config/accounts/ariat";

afterEach(cleanup);
function SearchSections() {
  const [active, setActive] = useState(0);
  return (
    <>
      <Today active={active} setActive={setActive} />
      <Reimagined active={active} setActive={setActive} />
    </>
  );
}
describe("Ariat evidence and real Boot Barn results", () => {
  it.each(ariat.queries)("synchronizes $id without hypothetical product cards", (q) => {
    const { container } = render(<SearchSections />);
    const today = within(container.querySelector("#today")! as HTMLElement);
    const acs = within(container.querySelector("#with-acs")! as HTMLElement);
    fireEvent.click(today.getByRole("button", { name: `“${q.query}”` }));
    expect(acs.getByRole("button", { name: `“${q.query}”` })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(today.getByRole("img")).toHaveAttribute("src", q.screenshot);
    expect(acs.getByRole("img")).toHaveAttribute("src", q.acsScreenshot);
    expect(today.getByText(q.merchandising!)).toBeInTheDocument();
    expect(acs.getByText(q.resultSummary!)).toBeInTheDocument();
    expect(container.querySelector("[data-product-card]")).toBeNull();
    fireEvent.click(acs.getByRole("button", { name: /captured search results/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("shows the three requested customer examples", () => {
    render(<Proof />);
    expect(screen.getByText("West Marine")).toBeInTheDocument();
    expect(screen.getByText("PacSun")).toBeInTheDocument();
    expect(screen.getByText("Ann Taylor")).toBeInTheDocument();
    expect(screen.queryByText("Boot Barn")).toBeNull();
  });
  it("shows customer success metrics without the modeled opportunity", () => {
    render(<Business />);
    for (const metric of ariat.outcomes) {
      expect(screen.getByText(metric.label)).toBeInTheDocument();
    }
    expect(screen.queryByText("Modeled Ariat Opportunity")).toBeNull();
    expect(screen.queryByRole("slider")).toBeNull();
  });
});
