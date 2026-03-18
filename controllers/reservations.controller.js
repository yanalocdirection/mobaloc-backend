export const createReservation = async (req, res) => {
  try {

    const {
      items,
      date_start,
      date_end,
      delivery,
      address,
      comment,
      total_amount
    } = req.body;

    console.log("NEW RESERVATION", req.body);

    return res.json({
      success: true,
      message: "Réservation reçue",
      reservation: {
        items,
        date_start,
        date_end,
        delivery,
        address,
        comment,
        total_amount
      }
    });

  } catch (error) {

    console.log("RESERVATION ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Erreur serveur"
    });

  }
};

export const getReservations = async (req, res) => {

  res.json({
    success: true,
    reservations: []
  });

};