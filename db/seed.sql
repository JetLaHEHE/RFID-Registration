-- Seed data

-- Admin user (password: admin123)
INSERT INTO users (name, email, phone, password_hash, role)
VALUES ('Admin', 'admin@rfid.local', '09170000000',
        '$2a$10$UwMOi0hImg9W0HIwfaD4SuLez58ungadxjr.gfyhUrVTAI6ypqcdi',
        'admin')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;

-- Sample RFID stickers
INSERT INTO rfid_stickers (serial_number, status)
VALUES
  ('RFID-00001', 'available'),
  ('RFID-00002', 'available'),
  ('RFID-00003', 'available'),
  ('RFID-00004', 'available'),
  ('RFID-00005', 'available'),
  ('RFID-00006', 'available'),
  ('RFID-00007', 'available'),
  ('RFID-00008', 'available'),
  ('RFID-00009', 'available'),
  ('RFID-00010', 'available')
ON CONFLICT (serial_number) DO NOTHING;
