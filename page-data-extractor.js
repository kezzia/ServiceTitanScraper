import { TECH_NAMES_MAP } from "./tech-names.js";

/**
 * Converts formal tech names used in ServiceTitan to format that can be pasted into Sheets.
 * List will be empty if no tech is assigned.
 * @param {NodeList} techNamesNodeList - Unformatted names scraped from ServiceTitan.
 * @returns {String} Single string of all the names in the entry, comma separated.
 */
function extractSheetsFriendlyTechNames(techNamesNodeList) {
  let techNames = new Array();
  if (techNamesNodeList.length > 0) {
    techNamesNodeList.forEach((node) => {
      let name = node.innerText.trim();
      if (TECH_NAMES_MAP.has(name)) {
        techNames.push(TECH_NAMES_MAP.get(name));
      }
    });
  }
  return techNames.toString();
}

/**
 * Returns the date of any appointment card given.
 * @param {Node} appointmentCard - Any appointment card element.
 * @returns {Date} Date of supplied appointmentCard.
 */
function getDate(appointmentCard) {
  let rawDate = appointmentCard.querySelector(".BodyText.nowrap__C_0Fh.BodyText--small").innerText;
  return new Date(rawDate);
}


/**
 * Returns the most recent appointment from a list of all a Job's appointments.
 * The appointment card container always has at least 1 child and appointment cards
 * are always in chronological order.
 * @param {NodeList} appointmentCardsList - Full list of appointmentCards for this job.
 * @returns {Node} Latest appointment where date <= today.
 */
function getMostRecentAppointmentCard(appointmentCardsList) {
  let mostRecentCardIndex = appointmentCardsList.length - 1;
  let today = new Date();

  while(mostRecentCardIndex >= 0) {
    let mostRecentAppointmentCard = appointmentCardsList[mostRecentCardIndex];
    let mostRecentAppointmentDate = getDate(mostRecentAppointmentCard);
    if (mostRecentAppointmentDate.getTime() <= today.getTime()) {
      return mostRecentAppointmentCard;
    }
    mostRecentCardIndex--;
  }
  
  // If we get here all appointments are in the future.
  // TODO: If all appointments are in the future return the one closest to today.
  let mostRecentAppointmentCard = appointmentCardsList[appointmentCardsList.length - 1];
  return mostRecentAppointmentCard;
}


/**
 * Returns the formatted address of the current job.
 * @returns {String} Service address.
 */
function getAddress() {
  const serviceAddressName = document.querySelector("[href*='Customer']").innerText.trim();
  const billingAddressName = document.querySelector("[href*='Location']").innerText.trim();

  const addressElements = document.querySelectorAll("[href*='http://maps.google.com/']");
  let serviceAddress = addressElements[0].innerText.trim();
  let billingAddress =  addressElements[1].innerText.trim();

  let addressLine1 = billingAddressName;
  let addressLine2 = billingAddress;

  // Split on comma to remove the state and zipcode from the addresses.
  let serviceAddressPt1 = serviceAddress.split(",")[0];
  let billingAddressPt1 = billingAddress.split(",")[0];
  if (serviceAddressPt1.toLowerCase() != billingAddressPt1.toLowerCase()) {
    addressLine1 += " (" + serviceAddressPt1 + ")";
  }

  return (addressLine1 + "\n" + addressLine2);
}


/**
 * Scrape job number from URL
 * @returns {String}
 */
function getJobNumber() {
  const currentUrl = window.location.href;
  let splitUrl = currentUrl.split("?")[0].split("/");
  return splitUrl[splitUrl.length - 1];
}

// Extracts data from go.servicetitan.com/#/Job/Index/* pages
function extractPageData() {
  const pageText = document.body.innerText;

  const jobNumber = getJobNumber();

  let appointmentCards = document.querySelectorAll("[class^='appointment-card-wrapper__']");
  const mostRecentAppointmentCard = getMostRecentAppointmentCard(appointmentCards);
  
  const date = getDate(mostRecentAppointmentCard).toLocaleDateString();

  const jobCustomer = getAddress();

  const techNamesList = mostRecentAppointmentCard.querySelectorAll("[class*='appointment-card-technician-name__']");
  const techNames = extractSheetsFriendlyTechNames(techNamesList);

  return {
    date: date,
    jobNumber: jobNumber,
    techNames: techNames,
    jobCustomer: jobCustomer
  };
}

function waitOnPageLoad() {
  if (document.readyState === "loading") {
    return new Promise((resolve) => {
      document.addEventListener(
        "DOMContentLoaded", () => resolve(extractPageData()), { once: true });
    });
  }
  return extractPageData();
}


/**
 * Creates test data
 * @returns {Object}
 */
export function extractJobData(doc = document) {
  const date = doc.querySelector("[data-testid='date']")?.textContent?.trim() ?? "";
  const jobNumber = doc.querySelector("[data-testid='job-number']")?.textContent?.trim() ?? "";
  const customerAddress = doc.querySelector("[data-testid='customer-address']")?.textContent?.trim() ?? "";
  const techName = doc.querySelector("[data-testid='tech-name']")?.textContent?.trim() ?? "";
  return { date, jobNumber, customerAddress, techName };
}

export { extractPageData, waitOnPageLoad };
