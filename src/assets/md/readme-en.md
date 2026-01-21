# Operating Instructions

Welcome to the Lottery System. This system is designed for large-scale events, featuring 3D sphere visualization, multiple lottery strategies, and flexible prize configurations.

## Core Lottery Logic

1. **One Prize Per Person**:
   - By default, each participant can win at most once during the event. Once a win is confirmed, the person is automatically removed from the pool for all subsequent draws.
   
2. **Intern Priority Feature**:
   - During the **first session** of draws (for any prize), the system prioritizes participants with the identity "实习生" (Intern).
   - If there are fewer interns than required, the system will randomly supplement the draw with other members.
   - If there are more interns than required, the system will pick randomly among the interns.
   
3. **Confirmation & Redraw Mechanism**:
   - A confirmation dialog appears after each draw session.
   - **Confirm Result**: Formally saves the winning record and removes winners from the pool.
   - **Redraw**: Discards the current result, returns participants to the pool, and allows a fresh draw for the current round.

4. **Repeatable Draws**:
   - If "Full Participation" (Repeatable) is checked in Prize Configuration, the prize will not follow the "One Prize Per Person" rule and will draw from all imported participants, including previous winners.

5. **Full Data Display**:
   - The 3D background displays all imported participants without a hard limit, ensuring everyone is visualized in the scene.

## Operating Steps

1. **Personnel Import**:
   - Go to "Person Configuration" -> "Person List" -> "Download Template".
   - Fill in participant info in Excel. Ensure the **Identity** column is set to "实习生" (Intern) if you wish to use the priority feature.
   - Click "Upload File" to import. We recommend doing a data audit before the event starts.

2. **Prize Configuration**:
   - Go to "Prize Configuration" to set prize names, total counts, and draw sizes.
   - Use the left handles to drag and reorder prizes.

3. **Drawing**:
   - Return to the Home page and use the button or shortcuts.
   - Always click "Confirm" after a draw to save the results.

## Shortcuts

The following shortcuts are available on the main draw page:

| Shortcut | Description |
| --- | --- |
| **Space** | Prepare / Start Draw / Stop Rolling / Confirm Result / Continue |
| **Enter** | Quickly confirm draw results when the dialog is active |
| **Esc** | Cancel current action / Redraw (if confirmation dialog is visible) |

## Important Notes

- **Data Security**: "Reset All Data" in Interface Configuration is irreversible. Use with caution.
- **Audio Control**: Left-click the home background to toggle music play/pause; right-click for the next track.
- **Customization**: You can customize titles, card colors, fonts, and 3D patterns in "Global Config".
- **Browser Suggestion**: Chrome or Edge is recommended for best 3D performance. Ensure the page is focused to respond to shortcuts.
