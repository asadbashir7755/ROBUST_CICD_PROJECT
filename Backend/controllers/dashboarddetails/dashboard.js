const { User, ListingItem, Reservation, ContactUs } = require("../../models");

exports.fetchUsersStats = async (req, res) => {
    try {
        const usersCount = await User.count();
        res.status(200).json({ usersCount });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch users stats" });
    }
};

exports.fetchItemsStats = async (req, res) => {
    try {
        const itemsCount = await ListingItem.count();
        res.status(200).json({ itemsCount });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch items stats" });
    }
};

exports.fetchReservationsStats = async (req, res) => {
    try {
        const reservationsCount = await Reservation.count();
        res.status(200).json({ reservationsCount });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch reservations stats" });
    }
};

exports.fetchContactsStats = async (req, res) => {
    try {
        const contactsCount = await ContactUs.count();
        res.status(200).json({ contactsCount });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch contacts stats" });
    }
};
