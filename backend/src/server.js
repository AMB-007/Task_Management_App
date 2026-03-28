import crypto from 'node:crypto';
import dotenv from 'dotenv';
import cors from 'cors';
import express from 'express';
import {
  execute,
  initializeDatabase,
  query,
  withTransaction,
} from './db.js';
import { ensureSchema } from './schema.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const DEFAULT_SETTINGS = {
  darkMode: false,
  focusMode: false,
  notificationsEnabled: true,
  defaultStudyDuration: 25,
};

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function createId() {
  return crypto.randomUUID();
}

function toIso(value) {
  if (!value) {
    return null;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  return value.replace(' ', 'T');
}

function parseTags(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

function mapTask(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    subject: row.subject,
    deadline: row.deadline,
    estimatedDuration: row.estimated_duration,
    actualDuration: row.actual_duration,
    priority: row.priority,
    status: row.status,
    tags: parseTags(row.tags),
    createdAt: toIso(row.created_at),
    completedAt: toIso(row.completed_at),
  };
}

function mapNote(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    linkedTaskId: row.linked_task_id || undefined,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function mapSession(row) {
  return {
    id: row.id,
    taskId: row.task_id || undefined,
    startTime: toIso(row.start_time),
    endTime: toIso(row.end_time),
    duration: row.duration,
    completed: Boolean(row.completed),
  };
}

function mapSettings(row) {
  if (!row) {
    return DEFAULT_SETTINGS;
  }

  return {
    darkMode: Boolean(row.dark_mode),
    focusMode: Boolean(row.focus_mode),
    notificationsEnabled: Boolean(row.notifications_enabled),
    defaultStudyDuration: row.default_study_duration,
  };
}

async function getTaskById(id) {
  const rows = await query('SELECT * FROM tasks WHERE id = ?', [id]);
  return rows[0] ? mapTask(rows[0]) : null;
}

async function getNoteById(id) {
  const rows = await query('SELECT * FROM notes WHERE id = ?', [id]);
  return rows[0] ? mapNote(rows[0]) : null;
}

async function getSettingsRecord() {
  const rows = await query('SELECT * FROM settings WHERE id = 1');
  return rows[0] ? mapSettings(rows[0]) : DEFAULT_SETTINGS;
}

async function getBootstrapData() {
  const [taskRows, noteRows, sessionRows, settingsRows] = await Promise.all([
    query('SELECT * FROM tasks ORDER BY created_at DESC'),
    query('SELECT * FROM notes ORDER BY updated_at DESC'),
    query('SELECT * FROM sessions ORDER BY start_time DESC'),
    query('SELECT * FROM settings WHERE id = 1'),
  ]);

  return {
    tasks: taskRows.map(mapTask),
    notes: noteRows.map(mapNote),
    sessions: sessionRows.map(mapSession),
    settings: mapSettings(settingsRows[0]),
    notifications: [],
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/bootstrap', async (_req, res, next) => {
  try {
    res.json(await getBootstrapData());
  } catch (error) {
    next(error);
  }
});

app.get('/api/tasks', async (_req, res, next) => {
  try {
    const rows = await query('SELECT * FROM tasks ORDER BY created_at DESC');
    res.json(rows.map(mapTask));
  } catch (error) {
    next(error);
  }
});

app.post('/api/tasks', async (req, res, next) => {
  try {
    const task = {
      id: createId(),
      title: req.body.title,
      description: req.body.description || '',
      subject: req.body.subject || 'General',
      deadline: req.body.deadline,
      estimatedDuration: Number(req.body.estimatedDuration || 25),
      actualDuration: Number(req.body.actualDuration || 0),
      priority: req.body.priority || 'medium',
      status: req.body.status || 'pending',
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      createdAt: req.body.createdAt || new Date().toISOString(),
      completedAt: req.body.completedAt || null,
    };

    if (!task.title || !task.deadline) {
      res.status(400).json({ error: 'Title and deadline are required.' });
      return;
    }

    await execute(
      `INSERT INTO tasks (
        id,
        title,
        description,
        subject,
        deadline,
        estimated_duration,
        actual_duration,
        priority,
        status,
        tags,
        created_at,
        completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        task.id,
        task.title,
        task.description,
        task.subject,
        task.deadline,
        task.estimatedDuration,
        task.actualDuration,
        task.priority,
        task.status,
        JSON.stringify(task.tags),
        task.createdAt.replace('T', ' ').slice(0, 19),
        task.completedAt ? task.completedAt.replace('T', ' ').slice(0, 19) : null,
      ]
    );

    res.status(201).json(await getTaskById(task.id));
  } catch (error) {
    next(error);
  }
});

app.put('/api/tasks/:id', async (req, res, next) => {
  try {
    const existingTask = await getTaskById(req.params.id);

    if (!existingTask) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const updatedTask = {
      ...existingTask,
      ...req.body,
      id: existingTask.id,
      tags: Array.isArray(req.body.tags) ? req.body.tags : existingTask.tags,
    };

    await execute(
      `UPDATE tasks
       SET title = ?,
           description = ?,
           subject = ?,
           deadline = ?,
           estimated_duration = ?,
           actual_duration = ?,
           priority = ?,
           status = ?,
           tags = ?,
           completed_at = ?
       WHERE id = ?`,
      [
        updatedTask.title,
        updatedTask.description || '',
        updatedTask.subject || 'General',
        updatedTask.deadline,
        Number(updatedTask.estimatedDuration || 25),
        Number(updatedTask.actualDuration || 0),
        updatedTask.priority || 'medium',
        updatedTask.status || 'pending',
        JSON.stringify(updatedTask.tags || []),
        updatedTask.completedAt
          ? updatedTask.completedAt.replace('T', ' ').slice(0, 19)
          : null,
        existingTask.id,
      ]
    );

    res.json(await getTaskById(existingTask.id));
  } catch (error) {
    next(error);
  }
});

app.delete('/api/tasks/:id', async (req, res, next) => {
  try {
    await execute('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.get('/api/notes', async (_req, res, next) => {
  try {
    const rows = await query('SELECT * FROM notes ORDER BY updated_at DESC');
    res.json(rows.map(mapNote));
  } catch (error) {
    next(error);
  }
});

app.post('/api/notes', async (req, res, next) => {
  try {
    const note = {
      id: createId(),
      title: req.body.title,
      content: req.body.content,
      linkedTaskId: req.body.linkedTaskId || null,
      createdAt: req.body.createdAt || new Date().toISOString(),
      updatedAt: req.body.updatedAt || new Date().toISOString(),
    };

    if (!note.title || !note.content) {
      res.status(400).json({ error: 'Title and content are required.' });
      return;
    }

    await execute(
      `INSERT INTO notes (
        id,
        title,
        content,
        linked_task_id,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        note.id,
        note.title,
        note.content,
        note.linkedTaskId,
        note.createdAt.replace('T', ' ').slice(0, 19),
        note.updatedAt.replace('T', ' ').slice(0, 19),
      ]
    );

    res.status(201).json(await getNoteById(note.id));
  } catch (error) {
    next(error);
  }
});

app.put('/api/notes/:id', async (req, res, next) => {
  try {
    const existingNote = await getNoteById(req.params.id);

    if (!existingNote) {
      res.status(404).json({ error: 'Note not found.' });
      return;
    }

    const updatedNote = {
      ...existingNote,
      ...req.body,
      id: existingNote.id,
      updatedAt: new Date().toISOString(),
    };

    await execute(
      `UPDATE notes
       SET title = ?,
           content = ?,
           linked_task_id = ?,
           updated_at = ?
       WHERE id = ?`,
      [
        updatedNote.title,
        updatedNote.content,
        updatedNote.linkedTaskId || null,
        updatedNote.updatedAt.replace('T', ' ').slice(0, 19),
        existingNote.id,
      ]
    );

    res.json(await getNoteById(existingNote.id));
  } catch (error) {
    next(error);
  }
});

app.delete('/api/notes/:id', async (req, res, next) => {
  try {
    await execute('DELETE FROM notes WHERE id = ?', [req.params.id]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.get('/api/sessions', async (_req, res, next) => {
  try {
    const rows = await query('SELECT * FROM sessions ORDER BY start_time DESC');
    res.json(rows.map(mapSession));
  } catch (error) {
    next(error);
  }
});

app.post('/api/sessions', async (req, res, next) => {
  try {
    const session = {
      id: createId(),
      taskId: req.body.taskId || null,
      startTime: req.body.startTime || new Date().toISOString(),
      endTime: req.body.endTime || null,
      duration: Number(req.body.duration || 0),
      completed: Boolean(req.body.completed),
    };

    await execute(
      `INSERT INTO sessions (
        id,
        task_id,
        start_time,
        end_time,
        duration,
        completed
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        session.taskId,
        session.startTime.replace('T', ' ').slice(0, 19),
        session.endTime ? session.endTime.replace('T', ' ').slice(0, 19) : null,
        session.duration,
        session.completed,
      ]
    );

    res.status(201).json({
      id: session.id,
      taskId: session.taskId || undefined,
      startTime: session.startTime,
      endTime: session.endTime,
      duration: session.duration,
      completed: session.completed,
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/settings', async (_req, res, next) => {
  try {
    res.json(await getSettingsRecord());
  } catch (error) {
    next(error);
  }
});

app.put('/api/settings', async (req, res, next) => {
  try {
    const currentSettings = await getSettingsRecord();
    const nextSettings = {
      ...currentSettings,
      ...req.body,
    };

    await execute(
      `UPDATE settings
       SET dark_mode = ?,
           focus_mode = ?,
           notifications_enabled = ?,
           default_study_duration = ?
       WHERE id = 1`,
      [
        nextSettings.darkMode,
        nextSettings.focusMode,
        nextSettings.notificationsEnabled,
        Number(nextSettings.defaultStudyDuration || 25),
      ]
    );

    res.json(await getSettingsRecord());
  } catch (error) {
    next(error);
  }
});

app.post('/api/import', async (req, res, next) => {
  try {
    const payload = req.body || {};

    await withTransaction(async (connection) => {
      await connection.execute('DELETE FROM sessions');
      await connection.execute('DELETE FROM notes');
      await connection.execute('DELETE FROM tasks');

      const importedTasks = Array.isArray(payload.tasks) ? payload.tasks : [];
      for (const task of importedTasks) {
        await connection.execute(
          `INSERT INTO tasks (
            id,
            title,
            description,
            subject,
            deadline,
            estimated_duration,
            actual_duration,
            priority,
            status,
            tags,
            created_at,
            completed_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            task.id || createId(),
            task.title,
            task.description || '',
            task.subject || 'General',
            task.deadline,
            Number(task.estimatedDuration || 25),
            Number(task.actualDuration || 0),
            task.priority || 'medium',
            task.status || 'pending',
            JSON.stringify(task.tags || []),
            (task.createdAt || new Date().toISOString()).replace('T', ' ').slice(0, 19),
            task.completedAt
              ? task.completedAt.replace('T', ' ').slice(0, 19)
              : null,
          ]
        );
      }

      const importedNotes = Array.isArray(payload.notes) ? payload.notes : [];
      for (const note of importedNotes) {
        await connection.execute(
          `INSERT INTO notes (
            id,
            title,
            content,
            linked_task_id,
            created_at,
            updated_at
          ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            note.id || createId(),
            note.title,
            note.content,
            note.linkedTaskId || null,
            (note.createdAt || new Date().toISOString()).replace('T', ' ').slice(0, 19),
            (note.updatedAt || new Date().toISOString()).replace('T', ' ').slice(0, 19),
          ]
        );
      }

      const importedSessions = Array.isArray(payload.sessions)
        ? payload.sessions
        : [];
      for (const session of importedSessions) {
        await connection.execute(
          `INSERT INTO sessions (
            id,
            task_id,
            start_time,
            end_time,
            duration,
            completed
          ) VALUES (?, ?, ?, ?, ?, ?)`,
          [
            session.id || createId(),
            session.taskId || null,
            (session.startTime || new Date().toISOString())
              .replace('T', ' ')
              .slice(0, 19),
            session.endTime
              ? session.endTime.replace('T', ' ').slice(0, 19)
              : null,
            Number(session.duration || 0),
            Boolean(session.completed),
          ]
        );
      }

      const importedSettings = {
        ...DEFAULT_SETTINGS,
        ...(payload.settings || {}),
      };
      await connection.execute(
        `UPDATE settings
         SET dark_mode = ?,
             focus_mode = ?,
             notifications_enabled = ?,
             default_study_duration = ?
         WHERE id = 1`,
        [
          importedSettings.darkMode,
          importedSettings.focusMode,
          importedSettings.notificationsEnabled,
          Number(importedSettings.defaultStudyDuration || 25),
        ]
      );
    });

    res.json(await getBootstrapData());
  } catch (error) {
    next(error);
  }
});

app.delete('/api/data', async (_req, res, next) => {
  try {
    await withTransaction(async (connection) => {
      await connection.execute('DELETE FROM sessions');
      await connection.execute('DELETE FROM notes');
      await connection.execute('DELETE FROM tasks');
      await connection.execute(
        `UPDATE settings
         SET dark_mode = FALSE,
             focus_mode = FALSE,
             notifications_enabled = TRUE,
             default_study_duration = 25
         WHERE id = 1`
      );
    });

    res.json(await getBootstrapData());
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    error: error.message || 'Something went wrong on the server.',
  });
});

async function startServer() {
  await initializeDatabase();
  await ensureSchema();

  app.listen(PORT, () => {
    console.log(`Study Planner backend listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start backend:', error);
  process.exit(1);
});
