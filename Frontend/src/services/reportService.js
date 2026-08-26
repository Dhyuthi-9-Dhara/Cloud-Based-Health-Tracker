// reportService.js
const API_URL = 'http://localhost:5000/api';

export const reportService = {
  async getAvailableReports(userId) {
    // Return list of simulated pre-compiled activity logs
    return [
      { id: "rep-101", title: "Daily Activity Summary", type: "CSV", size: "14 KB", date: new Date().toISOString().split('T')[0] },
      { id: "rep-102", title: "Weekly Engagement Trends", type: "PDF", size: "128 KB", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
      { id: "rep-103", title: "Device & Location Demographics", type: "CSV", size: "8 KB", date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }
    ];
  },

  async triggerReportDownload(reportId, userId, fileName = "activity_report") {
    // Generate actual downloadable CSV data mock in the frontend
    console.log(`Generating CSV payload for report ${reportId} for user ${userId}...`);
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Event ID,User ID,Event Type,Post ID,Device,Location,Duration(ms),Timestamp\n";
    
    // Attempt to fetch real recent user events for CSV report
    let events = [];
    try {
      const res = await fetch(`${API_URL}/analytics/user/${userId}`);
      if (res.ok) {
        const data = await res.json();
        events = data.recentEvents || [];
      }
    } catch (err) {
      console.warn("Could not fetch user events for report, using template metrics", err);
    }

    if (events.length === 0) {
      // Dummy data if empty
      csvContent += `E-742918,${userId},view,P-8821,Web-Safari,London,382,${new Date().toISOString()}\n`;
      csvContent += `E-742922,${userId},like,P-8821,Web-Safari,London,0,${new Date().toISOString()}\n`;
      csvContent += `E-742993,${userId},share,P-1120,Mobile-iOS,New York,0,${new Date().toISOString()}\n`;
    } else {
      events.forEach(e => {
        csvContent += `"${e.event_id || ''}","${e.user_id || ''}","${e.event_type || ''}","${e.post_id || ''}","${e.device || ''}","${e.location || ''}",${e.duration_ms || 0},"${e.event_time || ''}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${fileName}_${reportId}.csv`);
    document.body.appendChild(link); // Required for FF
    link.click();
    document.body.removeChild(link);
    return { success: true };
  }
};
