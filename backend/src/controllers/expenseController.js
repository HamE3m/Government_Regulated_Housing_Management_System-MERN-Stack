import mongoose from 'mongoose';
import Expense from '../models/expense.js';
import Landlord from '../models/landlord.js';
import Building from '../models/building.js';

export async function createExpense(req, res) {
    try {
        const {
            landlordId,
            buildingId,
            amount,
            reason,
            description,
            date
        } = req.body;
        const landlord = await Landlord.findById(landlordId);

        if (!landlord) {
            return res.status(404).json({
                success: false,
                message: 'Landlord not found'
            });
        }

        const building = await Building.findById(buildingId);

        if (!building) {
            return res.status(404).json({
                success: false,
                message: 'Building not found'
            });
        }

        if (building.owner?.toString() !== landlordId) {
            return res.status(403).json({
                success: false,
                message: 'This building does not belong to this landlord'
            });
        }

        const expense = new Expense({
            landlord: landlordId,
            building: buildingId,
            amount,
            reason,
            description,
            date
        });

        await expense.save();

        res.status(201).json({
            success: true,
            message: 'Expense added successfully',
            expense
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}



export async function getLandlordExpenses(req, res) {
    try {
        const { landlordId } = req.params;

        const expenses = await Expense.find({ landlord: landlordId })
            .populate('building', 'name address')
            .sort({ date: -1 });

        res.status(200).json({
            success: true,
            expenses
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}


export async function getLandlordExpenseTotal(req, res) {
    try {
        const { landlordId } = req.params;

        const result = await Expense.aggregate([
            {
                $match: {
                    landlord: new mongoose.Types.ObjectId(landlordId)
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const total = result.length > 0 ? result[0].total : 0;

        res.status(200).json({
            success: true,
            total
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}

export async function deleteExpense(req, res) {
    try {
        const { expenseId } = req.params;

        const expense = await Expense.findById(expenseId);

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: 'Expense not found'
            });
        }

        await Expense.findByIdAndDelete(expenseId);

        res.status(200).json({
            success: true,
            message: 'Expense deleted successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
}