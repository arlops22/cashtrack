import multer from 'multer';

import { ValidationError } from '../shared/errors';

const storage = multer.memoryStorage();

export const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
        files: 1,
    },
    fileFilter: function (req, file, cb) {
        if (file.mimetype !== 'text/csv') {
            return cb(new ValidationError('Invalid file', { file: ['Accepted format: CSV'] }));
        }

        cb(null, true);
    },
});
