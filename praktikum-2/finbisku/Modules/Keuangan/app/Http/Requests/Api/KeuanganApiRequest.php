<?php

namespace Modules\Keuangan\Http\Requests\Api;

use App\Models\Business;
use Modules\Keuangan\Http\Requests\KeuanganRequest;
use Modules\Keuangan\Models\Keuangan;

class KeuanganApiRequest extends KeuanganRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if (! $user) {
            return false;
        }

        $keuangan = $this->route('keuangan');

        if ($keuangan instanceof Keuangan) {
            if (! $user->isAdmin() && $keuangan->business?->user_id !== $user->id) {
                return false;
            }

            if ($this->filled('business_id')) {
                $business = Business::find($this->input('business_id'));
                if ($business && ! $user->isAdmin() && $business->user_id !== $user->id) {
                    return false;
                }
            }

            return true;
        }

        if (! $this->filled('business_id')) {
            return true;
        }

        $business = Business::find($this->input('business_id'));

        return $user->isAdmin() || ! $business || $business->user_id === $user->id;
    }
}
