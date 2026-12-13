//Tuodaan vaadittavat riippuvuudet
import express from "express";
import { prisma } from './prisma';

//Luodaan vakio app, joka on Express palvelinsovellus ja vakio port, joka saa arvokseen portin numeron.
const app : express.Application = express();
const port : number = Number(process.env.PORT) || 3000;

app.use(express.json());

//Palvelimen juuresta löytyy sovelluksen nimi/aihe
app.get('/', (_, res) => {
  res.send('Ravintolan pöytävarausjärjestelmä');
});

//Etsitään kaikki tallennetut pöydät ja palautetaan lista json-muodossa
app.get('/tables', async (_, res) => {
  const tables = await prisma.table.findMany();
  res.json(tables);
});

// Vaatimus 1 - Pöydän lisääminen
app.post('/tables', async (req, res) => {
  try {
    const { tableNumber, seats } = req.body;

    const table = await prisma.table.create({
      data: {
        tableNumber,
        seats,
      },
    });

    res.status(201).json(table);
    
  } catch (error) {
    res.status(500).json({
      error: 'Pöydän lisääminen epäonnistui',
    });
  }
});


// Vaatimus 2 - Varausten hakeminen
app.get('/reservations', async (_, res) => {
  try {
    const reservations = await prisma.reservation.findMany();

    if (reservations.length === 0) {
      return res.status(404).json({
        error: 'Varauksia ei löytynyt',
      });
    }

    res.json(reservations);
  } catch (error) {
    res.status(500).json({
      error: 'Varausten haku epäonnistui',
    });
  }
});


//Vaatimus 3 - Pöytävarauksen lisääminen
app.post('/reservations', async (req, res) => {
  try {
    const {customerName, reservationDate, partySize, tableId,} = req.body;

    const reservation = await prisma.reservation.create({
      data: {customerName, reservationDate: new Date(reservationDate), partySize, tableId},
    });

    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({
      error: 'Varauksen lisääminen epäonnistui',
    });
  }
});


// Vaatimus 4 - Varauksen poistaminen
app.delete('/reservations/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const reservation = await prisma.reservation.findUnique({
      where: {
        id,
      },
    });

    if (!reservation) {
      return res.status(404).json({
        error: 'Varausta ei löytynyt',
      });
    }

    await prisma.reservation.delete({
      where: {
        id,
      },
    });

    res.json({
      message: 'Varaus poistettu',
    });
  } catch (error) {
    res.status(500).json({
      error: 'Varauksen poistaminen epäonnistui',
    });
  }
});

//Vaatimus 5 - Varausten hakeminen päivämäärällä
app.get('/reservations/date/:date', async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: {
        reservationDate: new Date(req.params.date),
      },
    });

    if (reservations.length === 0) {
      return res.status(404).json({
        error: 'Varauksia ei löytynyt',
      });
    }

    res.json(reservations);
  } catch (error) {
    res.status(500).json({
      error: 'Varausten haku epäonnistui',
    });
  }
});

app.listen(port, () => {
  console.log(`Serveri käynnistyi http://localhost:${port}`);
});