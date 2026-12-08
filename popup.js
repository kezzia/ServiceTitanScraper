document.addEventListener('DOMContentLoaded', () => {
  loadJobData();

  // Set up the reload button
  const reloadBtn = document.getElementById('reload-btn');
  reloadBtn.addEventListener('click', () => {
    // Show temporary loading state
    document.getElementById('date').textContent = 'Loading...';
    document.getElementById('job-number').textContent = 'Loading...';
    document.getElementById('tech-name').textContent = 'Loading...';
    document.getElementById('job-customer').textContent = 'Loading...';
    
    loadJobData();
  });
});

async function loadJobData() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab) return;

  // Execute script in the active tab to extract the data
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: extractPageData
  }, (injectionResults) => {
    if (injectionResults && injectionResults[0]) {
      const data = injectionResults[0].result;

      const jobDateEl = document.getElementById('date');
      const jobNumberEl = document.getElementById('job-number');
      const techNameEl = document.getElementById('tech-name');
      const jobCustomerEl = document.getElementById('job-customer');

      jobDateEl.textContent = data.date;
      jobNumberEl.textContent = data.jobNumber || 'Not found';
      techNameEl.textContent = data.techName || 'Not found'; 
      jobCustomerEl.textContent = data.jobCustomer || 'Not found';

      // Set up the copy entire row button (remove old listeners by cloning or direct reference)
      const copyBtn = document.getElementById('copy-row-btn');
      
      // Replace button with a clone to avoid stacking multiple click listeners on reloads
      const newCopyBtn = copyBtn.cloneNode(true);
      copyBtn.parentNode.replaceChild(newCopyBtn, copyBtn);

      newCopyBtn.addEventListener('click', () => {
        const date = jobDateEl.textContent;
        const jobNum = jobNumberEl.textContent;
        const jobNumLink = 
          '=HYPERLINK(CONCATENATE("https://go.servicetitan.com/#/Job/Index/",' + jobNum +
             '),' + jobNum + ')';
        const techName = techNameEl.textContent;
        const customer = jobCustomerEl.textContent;

        const rowText = `${date}\t${jobNumLink}\t${techName}\t"${customer}"`;
        
        navigator.clipboard.writeText(rowText).then(() => {
          const originalText = newCopyBtn.textContent;
          newCopyBtn.textContent = 'Copied!';
          newCopyBtn.style.backgroundColor = '#28a745';
          
          setTimeout(() => {
            newCopyBtn.textContent = originalText;
            newCopyBtn.style.backgroundColor = '#007bff';
          }, 1500);
        });
      });

    } else {
      document.getElementById('job-number').textContent = 'Error';
      document.getElementById('job-customer').textContent = 'Error';
    }
  });
}

// Extracts data from go.servicetitan.com/#/Job/Index/* pages
function extractPageData() {
  /**
   * Converts formal tech names used in ServiceTitan to format that can be pasted into Sheets.
   * @param {NodeList} techNamesNodeList - Unformatted names scraped from ServiceTitan.
   * @returns {String} Single string of all the names in the entry, comma separated.
   */
  function extractSheetsFriendlyTechNames(techNamesNodeList) {
    let techNames = new Array();
    const techNamesMap = new Map([
      ['Bladmir Paniagua', 'Blad'],
      ['Chris Bautista', 'Chris'],
      ['Jonatan Bautista', 'Jon'],
      ['Mo Tau', 'Mo']
    ]);

    techNamesNodeList.forEach((node) => {
      let name = node.innerText.trim();
      if (techNamesMap.has(name)) {
        techNames.push(techNamesMap.get(name));
      }
    });
    return techNames.toString();
  }

  /**
   * Returns the date of any appointment card given.
   * @param {Node} appointmentCard - Any appointment card element.
   * @returns {Date} Date of supplied appointmentCard in format MM/DD/YYYY.
   */
  function getDate(appointmentCard) {
    let rawDate = appointmentCard.querySelector('.BodyText.nowrap__C_0Fh.BodyText--small').innerText;
    return new Date(rawDate).toLocaleDateString();
  }


  /**
   * Returns the most recent appointment from a list of all a Job's appointments.
   * @param {NodeList} appointmentCardsList - Full list of appointmentCards for this job
   * @returns {Node} Appointment where date <= today
   */
  function getMostRecentAppointmentCard(appointmentCardsList) {
    let mostRecentCardIndex = appointmentCardsList.length - 1;
    let today = new Date().toLocaleDateString();

    while(mostRecentCardIndex >= 0) {
      let mostRecentAppointmentCard = appointmentCardsList[mostRecentCardIndex];
      let mostRecentAppointmentDate = getDate(mostRecentAppointmentCard);
      if (mostRecentAppointmentDate <= today) {
        return mostRecentAppointmentCard;
      }
      mostRecentCardIndex--;
    }
    
    // If we get here all appointments are in the future.
    // TODO: If all appointments are in the future return the one closest to today.
    let mostRecentAppointmentCard = appointmentCards[appointmentCards.length - 1];
    return mostRecentAppointmentCard;
  }


  // Billing Address
  // P Sherman
  // 42 Wallaby Way,
  // Syndey

  // Service Address
  // S Holmes
  // 221B Baker St,
  // London

  // ->

  // P Sherman (S Holmes - 221B Baker St) 
  // 42 Wallaby Way,
  // Sydney


  /**
   * Returns the formatted address of the current job.
   * @returns {String} Service address.
   */
  function getAddress() {
    // TODO: Combine billing and service addresses if they are different.
    const serviceAddressName = document.querySelector('[href*="Customer"]').innerText.trim();
    const billingAddressName = document.querySelector('[href*="Location"]').innerText.trim();

    const addressElements = document.querySelectorAll('[href*="http://maps.google.com/"]');
    let serviceAddress = addressElements[0].innerText.trim();
    let billingAddress =  addressElements[1].innerText.trim();

    let addressLine1 = billingAddressName;
    let addressLine2 = billingAddress;

    // Split on comma to remove the state and zipcode from the addresses.
    serviceAddressPt1 = serviceAddress.split(',')[0];
    billingAddressPt1 = billingAddress.split(',')[0];
    if (serviceAddressPt1.toLowerCase() != billingAddressPt1.toLowerCase()) {
      addressLine1 += ' (' + serviceAddressPt1 + ')';
    }

    return (addressLine1 + '\n' + addressLine2);
  }

  function getJobNumber() {
    const currentUrl = window.location.href;
    let splitUrl = currentUrl.split('/');
    return splitUrl[splitUrl.length - 1];
  }

  const pageText = document.body.innerText;

  const jobNumber = getJobNumber();

  let appointmentCards = document.querySelectorAll('.appointment-card-wrapper__AaTkK');
  const mostRecentAppointmentCard = getMostRecentAppointmentCard(appointmentCards);
  
  const date = getDate(mostRecentAppointmentCard);

  const jobCustomer = getAddress();

  const techNamesList = mostRecentAppointmentCard.querySelectorAll('.BodyText.cursor-pointer.appointment-card-technician-name__w26bz.BodyText--small');
  const techNames = extractSheetsFriendlyTechNames(techNamesList);

  return {
    date: date,
    jobNumber: jobNumber,
    techName: techNames,
    jobCustomer: jobCustomer
  };
}
