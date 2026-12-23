import { useState, useEffect, useCallback } from "react";
export default function App() {
	const [data, setData] = useState({
		date: "Loading...",
		jobNumber: "Loading...",
		techNames: "Loading...",
		jobCustomer: "Loading...",
	});

	const [copied, setCopied] = useState(false);

	const loadJobData = useCallback(async () => {
		setData({
			date: "Loading...",
			jobNumber: "Loading...",
			techNames: "Loading...",
			jobCustomer: "Loading...",
		});


		const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
		if (!tab) return;

		chrome.scripting.executeScript(
			{
				target: {tabId: tab.id},
				files: ["page-data-extractor.js"],
			},
			(injectionResults) => {
				const result = injectionResults?.[0]?.result;
				if (result) {
					setData({
						date: result.date || "Not found",
						jobNumber: result.jobNumber || "Not found",
						techNames: result.techNames || "Not found",
						jobCustomer: result.jobCustomer || "Not found",
					}); 
				} else {
					setData({
						date: "Error",
						jobNumber: "Error",
						techNames: "Error",
						jobCustomer: "Error",
					});
				}
			}
		);
	}, []);

	useEffect(() => {
		loadJobData();
	}, [loadJobData]);

	const handleCopyRow = () => {
	    const jobNumLink =
	      "=HYPERLINK(CONCATENATE('https://go.servicetitan.com/#/Job/Index/'," +
	      data.jobNumber +
	      ")," +
	      data.jobNumber +
	      ")";

	    const rowText = `${data.date}\t${jobNumLink}\t${data.techNames}\t"${data.jobCustomer}"`;

	    navigator.clipboard.writeText(rowText).then(() => {
      		setCopied(true);
      		setTimeout(() => setCopied(false), 1500);
    	});
	};


	return (
		<div>
		  <div className="header-container">
		    <h3>Job Details Row</h3>
		    <button id="reload-btn" title="Reload Data" onClick={loadJobData}>🔄 Refresh</button>
		  </div>
		  
		  <table>
		    <thead>
		      <tr>
		        <th>Date</th>
		        <th>Job Number</th>
		        <th>Tech Names</th>
		        <th>Job Customer</th>
		        <th>Action</th>
		      </tr>
		    </thead>
		    <tbody>
		      <tr>
		        <td className="content-cell" id="date">{data.date}</td>
		        <td className="content-cell" id="job-number">{data.jobNumber}</td>
		        <td className="content-cell" id="tech-name">{data.techNames}</td>
		        <td className="content-cell" id="job-customer">{data.jobCustomer}</td>
		        <td className="action-cell">
		          <button 
		          	className={`action-button ${copied ? "copied" : ""}`}
		          	onClick={handleCopyRow}>
		          	{/*dont let css live in here. apply the style and let the css file sort it out*/}
		          	{copied ? "Copied!" : "Copy Row"}
		          </button>
		        </td>
		      </tr>
		    </tbody>
		  </table>				
		</div>
	);
}
