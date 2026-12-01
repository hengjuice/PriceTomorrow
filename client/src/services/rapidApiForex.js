import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const rapidApiForexHeaders = {
    'X-RapidAPI-Key': process.env.REACT_APP_RAPIDAPI_KEY,
    'X-RapidAPI-Host': 'finviz2.p.rapidapi.com'
  }
const baseUrl = 'https://finviz2.p.rapidapi.com/api/v1'

const rapidApiForexParams = {mode: 'percentage'}

const createRequest = (url) => ({url, headers: rapidApiForexHeaders, params: rapidApiForexParams })

export const rapidApiForex = createApi({
    reducerPath: 'rapidApiForex',
    baseQuery: fetchBaseQuery({ baseUrl }),
    endpoints: (builder) => ({
        getRecentRates: builder.query({
            query: () => createRequest(`/forex`),
        }),
    }),
});

export const {
    useGetRecentRatesQuery
} = rapidApiForex;
