const { Reservation, ListingItem, BlockedDate } = require('../models');
const { Op, Sequelize } = require('sequelize');

async function updateCompletedReservations() {
    const now = new Date();
    // In JSON 'dates', we can't easily query 'dates.endDate' < now unless we extract it.
    // However, for this migration, it might be easier to fetch 'booked' ones and check in memory if volume is low.
    // OR use postgres JSON operator: dates->>'endDate'

    // Fetch all booked
    const booked = await Reservation.findAll({ where: { status: 'booked' } });

    for (const res of booked) {
        // Parse dates if JSON
        const endDate = new Date(res.dates.endDate);
        if (endDate < now) {
            await res.update({ status: 'completed' });

            // Unblock
            await BlockedDate.destroy({
                where: {
                    propertyId: res.propertyId,
                    startDate: res.dates.startDate, // Exact match on stored date string
                    endDate: res.dates.endDate
                }
            });
        }
    }
}

exports.getAllReservations = async (req, res) => {
    try {
        await updateCompletedReservations();
        const reservations = await Reservation.findAll({
            include: [{ model: ListingItem, as: 'property' }]
        });
        res.status(200).json(reservations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getUserReservations = async (req, res) => {
    try {
        await updateCompletedReservations();
        const userId = req.user.userId;

        // Query JSON user field for id match OR simpler:
        // Since we are moving to userId column relation, check 'userId' column (populated in model?)
        // In my model I added 'userId'.
        // If the 'userId' column is populated, perfect.
        // If data is old/migrated, might need JSON check.
        // I'll check both or assume userId column usage for new system.

        const isPostgres = Reservation.sequelize.getDialect() === 'postgres';
        const where = isPostgres ? {
            [Op.or]: [
                { userId: userId },
                Sequelize.literal(`"user"->>'id' = '${userId}'`)
            ]
        } : { userId: userId };

        const reservations = await Reservation.findAll({
            where,
            include: [{ model: ListingItem, as: 'property' }]
        });

        res.status(200).json(reservations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getPropertyReservations = async (req, res) => {
    try {
        const { propertyId } = req.params;
        const reservations = await Reservation.findAll({ where: { propertyId } });
        const property = await ListingItem.findByPk(propertyId);
        res.status(200).json({ property, reservations });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getReservation = async (req, res) => {
    try {
        const reservation = await Reservation.findByPk(req.params.id, {
            include: [{ model: ListingItem, as: 'property' }]
        });

        if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

        // Format to match frontend expectations
        const r = reservation.toJSON();
        const formatted = {
            ...r,
            propertyId: r.property || r.propertyId, // If populated, it acts as propertyId object
            // dates are already in r.dates
        };

        res.status(200).json(formatted);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createReservation = async (req, res) => {
    try {
        // req.body contains dates, guests, user, propertyId...
        // Ensure userId is set
        const data = { ...req.body };
        if (req.body.user && req.body.user.id) {
            data.userId = req.body.user.id;
        }

        const reservation = await Reservation.create(data);
        res.status(201).json({ message: "Reservation created", reservation });
    } catch (error) {
        console.error("Error creating reservation:", error);
        res.status(500).json({ message: error.message });
    }
};

exports.cancelReservation = async (req, res) => {
    try {
        const reservationId = req.params.id;
        const userId = req.user.userId;

        const isPostgres = Reservation.sequelize.getDialect() === 'postgres';
        const where = isPostgres ? {
            id: reservationId,
            [Op.or]: [
                { userId: userId },
                Sequelize.literal(`"user"->>'id' = '${userId}'`)
            ]
        } : { id: reservationId, userId: userId };

        const reservation = await Reservation.findOne({ where });

        if (!reservation) return res.status(404).json({ message: "Not found" });

        await reservation.update({ status: 'cancelled' });

        // Remove blocked dates
        await BlockedDate.destroy({
            where: {
                propertyId: reservation.propertyId,
                startDate: reservation.dates.startDate,
                endDate: reservation.dates.endDate
            }
        });

        res.status(200).json({ message: "Cancelled", reservation });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.checkUserReservations = async (req, res) => {
    try {
        const userId = req.user.userId;
        const isPostgres = Reservation.sequelize.getDialect() === 'postgres';
        const where = isPostgres ? {
            [Op.or]: [
                { userId: userId },
                Sequelize.literal(`"user"->>'id' = '${userId}'`)
            ]
        } : { userId: userId };

        const count = await Reservation.count({ where });
        res.status(200).json({ hasReservations: count > 0 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
