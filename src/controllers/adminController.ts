import type { Request, Response } from 'express';
import { getAllSettings, updateSetting } from '../services/settingsService.js';

export const getAdminSettings = async (req: Request, res: Response) => {
    try {
        const settings = await getAllSettings();

        // Check if user wants HTML (for a simple "Admin Page" feel)
        if (req.headers.accept?.includes('text/html')) {
            let rows = settings.map(s => `
            <tr>
                <td><strong>${s.key}</strong></td>
                <td><input type="text" name="${s.key}" value="${s.value || ''}" form="settings-form"></td>
                <td>${s.updated_at.toLocaleString()}</td>
            </tr>
        `).join('');

            return res.send(`
            <html>
                <head>
                    <title>Admin Settings</title>
                    <style>
                        body { font-family: sans-serif; padding: 20px; background: #f4f4f9; }
                        table { width: 100%; border-collapse: collapse; background: white; }
                        th, td { padding: 12px; border: 1px solid #ddd; text-align: left; }
                        th { background: #eee; }
                        .container { max-width: 800px; margin: auto; }
                        button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; border-radius: 4px; }
                        button:hover { background: #0056b3; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>Application Settings</h1>
                        <form id="settings-form" action="/admin/settings/update" method="POST">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Key</th>
                                        <th>Value</th>
                                        <th>Last Updated</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rows}
                                </tbody>
                            </table>
                            <p><button type="submit">Update All Settings</button></p>
                        </form>
                    </div>
                </body>
            </html>
        `);
        }

        return res.json(settings);
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
};

export const updateAdminSettings = async (req: Request, res: Response) => {
    try {
        const updates = req.body;

        // Support both single update or multiple updates (from form)
        for (const key of Object.keys(updates)) {
            await updateSetting(key, updates[key]);
        }

        // If it was a form submisson, redirect back to list
        if (req.headers['content-type'] === 'application/x-www-form-urlencoded') {
            return res.redirect('/admin/settings');
        }

        return res.json({ status: 'ok', updated: Object.keys(updates) });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
};
