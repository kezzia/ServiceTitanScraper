import { extractJobData } from "../page-data-extractor.js";

describe("extractJobData", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  // Check that JobNumber, Customer Address and TechName are extracted from the DOM.
  test("extractBasicJobData", () => {
    // Arange
    document.body.innerHTML = 
    `
      <div>
        <div data-testid="date">12/22/2026</div>
        <div data-testid="job-number">1234567</div>
        <div data-testid="customer-address">1 Dr Carlton B Goodlett Pl San Francisco, CA 94102</div>
        <div data-testid="tech-name">Jane Doe</div>
      </div>
    `;
    const expectedData = {
      date: "12/22/2026",
      jobNumber: "1234567",
      customerAddress: "1 Dr Carlton B Goodlett Pl San Francisco, CA 94102",
      techName: "Jane Doe",
    };

    // Act
    const extractedData = extractJobData(document);
    
    // Assert
    expect(extractedData).toEqual(expectedData);
  });


  // Check that no errors are thrown when we don't get the expected value. We fail gracefully instead.
  test("extractButDontThrow", () => {
    // Arrange
    document.body.innerHTML =
    `
      <div>
        <div data-testid="job-number">1234567</div>
      </div>
    `;
    const expectedData = {
      date: "",
      jobNumber: "1234567",
      customerAddress: "",
      techName: "",
    };
    
    // Act
    const extractedData = extractJobData(document);

    // Assert
    expect(extractedData).toEqual(expectedData);
  });
});
