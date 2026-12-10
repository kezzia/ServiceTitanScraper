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
    files: ['tech-names.js', 'page-data-extractor.js']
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
