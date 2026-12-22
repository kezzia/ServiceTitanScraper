import { extractJobData } from './page-data-extractor.js';

describe("extractJobData", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  // Check that JobNumber, Customer Address and TechName are extracted from the DOM.
  test("extractBasicJobData", () => {
    document.body.innerHTML = 
    `
      <span data-testid="job-number">1234567</span>
      <div data-testid="customer-address">1 Dr Carlton B Goodlett Pl San Francisco, CA 94102</div>
      <div data-testid="tech-name">Jane Doe</div>
    `;

    expect(extractJobData(document)).toEqual({
      jobNumber: "1234567",
      customerAddress: "1 Dr Carlton B Goodlett Pl San Francisco, CA 94102",
      techName: "Jane Doe",
    });
  });

  // Check that no errors are thrown when we don't get the expected value. We fail gracefully instead.
  test("extractButDontThrow", () => {
    document.body.innerHTML = `<span data-testid="job-number">1234567</span>`;

    expect(extractJobData(document)).toEqual({
      jobNumber: "1234567",
      customerAddress: "",
      techName: "",
    });
  });
});
